-- « Je veux cette recette » et l'ardoise (planche « Toutes les recettes », validée le 25/12/2026).
--
-- Principes :
-- - Sans compte : une session anonyme suffit, comme pour signaler ou noter.
-- - Une demande n'est visible de tous qu'après l'accord d'un relecteur : personne ne peut afficher
--   un texte sur le site par ce chemin.
-- - Une voix par personne et par plat. Demander un plat déjà demandé, c'est voter pour lui.
-- - Toute écriture passe par une fonction de ce fichier ; les tables ne se lisent pas directement.

create table public.recipe_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80 and name !~ '[[:cntrl:]]'),
  -- Pays ou région, facultatif.
  country text check (char_length(country) between 2 and 60 and country !~ '[[:cntrl:]]'),
  -- « Phở bò » et « pho bo » : la même demande.
  name_key text not null generated always as (public.normaliser(name)) stored,
  language text not null default 'fr' check (language in ('fr', 'en')),
  -- pending : attend un relecteur ; listed : à l'ardoise ; writing : quelqu'un l'écrit ;
  -- published : reliée à une recette en ligne ; refused ; merged : réunie avec une autre demande.
  status text not null default 'pending'
    check (status in ('pending', 'listed', 'writing', 'published', 'refused', 'merged')),
  merged_into uuid references public.recipe_requests (id),
  recipe_id uuid references public.recipes (id) on delete set null,
  reply text check (char_length(reply) between 3 and 1000),
  -- Un compte supprimé laisse sa demande, sans lien vers la personne.
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'merged') = (merged_into is not null)),
  check (merged_into is distinct from id),
  check (status <> 'refused' or reply is not null)
);

-- Deux demandes ouvertes ne portent jamais le même nom.
create unique index recipe_requests_ouvertes_idx on public.recipe_requests (name_key)
  where status in ('pending', 'listed', 'writing');
create index recipe_requests_user_idx on public.recipe_requests (user_id);
create index recipe_requests_merged_idx on public.recipe_requests (merged_into);
create index recipe_requests_recipe_idx on public.recipe_requests (recipe_id);
create index recipe_requests_decided_by_idx on public.recipe_requests (decided_by);

-- Une voix reste comptée quand la session sans compte est effacée (30 jours), sans lien vers personne.
create table public.recipe_request_votes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.recipe_requests (id) on delete cascade,
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (request_id, user_id)
);
create index recipe_request_votes_user_idx on public.recipe_request_votes (user_id);

create trigger recipe_requests_maj before update on public.recipe_requests
  for each row execute function public.maj_updated_at();
create trigger recipe_request_votes_maj before update on public.recipe_request_votes
  for each row execute function public.maj_updated_at();

alter table public.recipe_requests enable row level security;
alter table public.recipe_request_votes enable row level security;
revoke all on public.recipe_requests, public.recipe_request_votes from anon, authenticated;
-- Aucune règle : les deux tables ne sont lues et écrites que par les fonctions ci-dessous.

create function public.voix_de(p_demande uuid) returns integer
language sql stable security definer set search_path = ''
as $$ select count(*)::integer from public.recipe_request_votes where request_id = p_demande $$;

-- Ouverte, ou la demande avec laquelle elle a été réunie : celle qui porte les voix.
create function public.demande_suivie(p_demande uuid) returns uuid
language sql stable security definer set search_path = ''
as $$
  with recursive suite as (
    select id, merged_into, 1 as rang from public.recipe_requests where id = p_demande
    union all
    select d.id, d.merged_into, s.rang + 1
      from suite s join public.recipe_requests d on d.id = s.merged_into
     where s.rang < 10
  )
  select id from suite order by rang desc limit 1
$$;

-- La recette en ligne qui porte exactement ce nom (titre, autre nom) : la demande est servie, sans
-- que personne n'ait à le dire.
create function public.recette_nommee(p_cle text) returns uuid
language sql stable security definer set search_path = ''
as $$
  select r.id
    from public.search_entries e
    join public.recipes r on r.region_id = e.region_id and r.slug = e.slug
   where e.kind = 'recette' and p_cle = any (e.names)
   order by r.created_at limit 1
$$;

-- Demander une recette : 10 par jour. Le même plat déjà demandé reçoit une voix de plus ; une
-- recette déjà en ligne n'est pas demandée (`published`).
create function public.demander_recette(p_nom text, p_pays text default null, p_langue text default 'fr')
returns table (id uuid, statut text, nouvelle boolean, voix integer)
language plpgsql security definer set search_path = ''
as $$
declare
  nom text := btrim(regexp_replace(coalesce(p_nom, ''), '\s+', ' ', 'g'));
  cle text := public.normaliser(p_nom);
  trouvee uuid;
begin
  perform public.consommer_limite('demander', 10, interval '1 day');
  -- Sans aucune lettre latine ni chiffre (« フォー »), la clé est vide : le nom ne se compare pas.
  if char_length(cle) < 2 then raise exception 'nom illisible' using errcode = '22023'; end if;

  -- Déjà en ligne : rien à demander.
  if public.recette_nommee(cle) is not null then
    return query select null::uuid, 'published', false, 0;
    return;
  end if;
  nouvelle := false;
  select d.id into trouvee from public.recipe_requests d
   where d.name_key = cle and d.status <> 'refused'
   order by d.status in ('merged', 'published'), d.created_at desc limit 1;
  if trouvee is null then
    insert into public.recipe_requests as d (name, country, language, user_id)
    values (nom, nullif(btrim(regexp_replace(coalesce(p_pays, ''), '\s+', ' ', 'g')), ''),
            p_langue, auth.uid())
    on conflict (name_key) where status in ('pending', 'listed', 'writing') do nothing
    returning d.id into trouvee;
    nouvelle := trouvee is not null;
    if trouvee is null then
      -- Demandée par quelqu'un d'autre au même instant.
      select d.id into trouvee from public.recipe_requests d
       where d.name_key = cle and d.status in ('pending', 'listed', 'writing');
    end if;
  end if;
  trouvee := public.demande_suivie(trouvee);
  insert into public.recipe_request_votes (request_id, user_id) values (trouvee, auth.uid())
  on conflict (request_id, user_id) do nothing;

  return query select d.id, d.status, demander_recette.nouvelle, public.voix_de(d.id)
                 from public.recipe_requests d where d.id = trouvee;
end
$$;

-- « Moi aussi », ou retirer sa voix. Seulement pour ce qui est à l'ardoise.
create function public.voter_demande(p_demande uuid, p_oui boolean) returns integer
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.consommer_limite('voter', 100, interval '1 day');
  if not exists (select 1 from public.recipe_requests
                  where id = p_demande and status in ('listed', 'writing')) then
    raise exception 'demande introuvable' using errcode = 'P0002';
  end if;
  if p_oui then
    insert into public.recipe_request_votes (request_id, user_id) values (p_demande, auth.uid())
    on conflict (request_id, user_id) do nothing;
  else
    delete from public.recipe_request_votes where request_id = p_demande and user_id = auth.uid();
  end if;
  return public.voix_de(p_demande);
end
$$;

-- L'ardoise, lue par tous : le nom, le pays et le nombre de voix, jamais qui a demandé.
create function public.ardoise()
returns table (id uuid, nom text, pays text, statut text, voix integer)
language sql stable security definer set search_path = ''
as $$
  select d.id, d.name, d.country, d.status, public.voix_de(d.id)
    from public.recipe_requests d
   where d.status in ('listed', 'writing') and public.recette_nommee(d.name_key) is null
   order by 5 desc, d.created_at
   limit 200
$$;

-- « Ma participation » : ce que la personne a demandé, ou soutenu d'une voix.
create function public.mes_demandes()
returns table (
  id uuid, nom text, statut text, voix integer, reponse text, region text, slug text,
  a_moi boolean, cree_le timestamptz
)
language sql stable security definer set search_path = ''
as $$
  with miennes as (
    select d.id, public.demande_suivie(d.id) as suivie, true as a_moi, d.created_at
      from public.recipe_requests d where d.user_id = auth.uid()
    union all
    select v.request_id, v.request_id, false, v.created_at
      from public.recipe_request_votes v where v.user_id = auth.uid()
  ), une as (
    -- Sa demande et sa voix pour le même plat : une seule ligne.
    select suivie, bool_or(a_moi) as a_moi, min(created_at) as created_at
      from miennes group by suivie
  )
  select d.id, d.name, case when r.id is null then d.status else 'published' end,
         public.voix_de(d.id), case when u.a_moi then d.reply end, r.region_id, r.slug,
         u.a_moi, u.created_at
    from une u
    join public.recipe_requests d on d.id = u.suivie
    left join public.recipes r
      on r.id = coalesce(d.recipe_id,
                         case when d.status <> 'refused' then public.recette_nommee(d.name_key) end)
   -- Une voix pour une demande écartée ensuite ne dit rien à la personne.
   where auth.uid() is not null and (u.a_moi or d.status <> 'refused')
   order by u.created_at desc
   limit 200
$$;

-- « À faire » : les demandes à lire et celles de l'ardoise, chacune avec la demande affichée et la
-- recette en ligne qui lui ressemblent le plus.
create function public.demandes_relecture()
returns table (
  id uuid, nom text, pays text, langue text, statut text, voix integer, cree_le timestamptz,
  proche uuid, proche_nom text, recette uuid, recette_nom text
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select d.id, d.name, d.country, d.language, d.status, public.voix_de(d.id), d.created_at,
         p.id, p.name, r.id, r.title
    from public.recipe_requests d
    left join lateral (
      select x.id, x.name from public.recipe_requests x
       where x.status in ('listed', 'writing') and x.id <> d.id
         and greatest(extensions.word_similarity(d.name_key, x.name_key),
                      extensions.word_similarity(x.name_key, d.name_key)) >= 0.5
       order by extensions.similarity(d.name_key, x.name_key) desc limit 1
    ) p on d.status = 'pending'
    left join lateral (
      select c.id, e.title
        from public.search_entries e
        join public.recipes c on c.region_id = e.region_id and c.slug = e.slug
        cross join unnest(e.names) as n (nom)
       where e.kind = 'recette'
         and greatest(extensions.word_similarity(d.name_key, n.nom),
                      extensions.word_similarity(n.nom, d.name_key)) >= 0.5
       order by extensions.similarity(d.name_key, n.nom) desc limit 1
    ) r on true
   where d.status in ('pending', 'listed', 'writing')
     and public.recette_nommee(d.name_key) is null
   order by d.status <> 'pending', case when d.status <> 'pending' then public.voix_de(d.id) end desc,
            d.created_at
   limit 400;
end
$$;

-- Décider : afficher (listed), dire qu'on l'écrit (writing), réunir (merged, `p_vers`), dire qu'elle
-- est en ligne (published, `p_recette`), ou écarter avec une raison (refused).
create function public.decider_demande(
  p_id uuid, p_statut text, p_vers uuid default null, p_recette uuid default null,
  p_reponse text default null
) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  d record;
  raison text := nullif(btrim(coalesce(p_reponse, '')), '');
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  select * into d from public.recipe_requests where id = p_id for update;
  if not found or d.status not in ('pending', 'listed', 'writing') then
    raise exception 'demande introuvable' using errcode = 'P0002';
  end if;
  if p_statut not in ('listed', 'writing', 'merged', 'published', 'refused') then
    raise exception 'statut inconnu' using errcode = '22023';
  end if;
  -- Décision motivée (DSA, art. 17).
  if p_statut = 'refused' and char_length(coalesce(raison, '')) < 3 then
    raise exception 'une réponse motivée est obligatoire' using errcode = '22023';
  end if;
  if p_statut = 'published' and not exists (select 1 from public.recipes where id = p_recette) then
    raise exception 'recette introuvable' using errcode = '22023';
  end if;
  if p_statut = 'merged' then
    if p_vers = p_id or not exists (select 1 from public.recipe_requests
                                     where id = p_vers and status in ('listed', 'writing')) then
      raise exception 'demande d''arrivée introuvable' using errcode = '22023';
    end if;
    -- Les voix suivent ; une personne qui a voté pour les deux n'en garde qu'une.
    update public.recipe_request_votes v set request_id = p_vers
     where v.request_id = p_id
       and (v.user_id is null
            or not exists (select 1 from public.recipe_request_votes w
                            where w.request_id = p_vers and w.user_id = v.user_id));
    delete from public.recipe_request_votes where request_id = p_id;
  end if;
  update public.recipe_requests
     set status = p_statut,
         merged_into = case when p_statut = 'merged' then p_vers end,
         recipe_id = case when p_statut = 'published' then p_recette end,
         reply = case when p_statut = 'refused' then raison end,
         decided_by = auth.uid(), decided_at = now()
   where id = p_id;
  perform public.journaliser('demande_' || p_statut, p_id::text, jsonb_build_object('nom', d.name));
end
$$;

-- Le résumé du jour sur Discord compte aussi les recettes demandées.
drop function public.resume_relecture();
create function public.resume_relecture()
returns table (
  propositions integer, signalements integer, contestations integer, demandes integer,
  depuis timestamptz
)
language sql stable security definer set search_path = ''
as $$
  with attente as (
    select 'p' as genre, p.appealed_at is not null as contestee, coalesce(p.appealed_at, p.created_at) as le
      from public.proposals p where p.status = 'pending'
    union all
    select 's', s.appealed_at is not null, coalesce(s.appealed_at, s.created_at)
      from public.reports s where s.status in ('received', 'in_progress')
    union all
    select 'd', false, d.created_at
      from public.recipe_requests d
     where d.status = 'pending' and public.recette_nommee(d.name_key) is null
  )
  select count(*) filter (where genre = 'p' and not contestee)::integer,
         count(*) filter (where genre = 's' and not contestee)::integer,
         count(*) filter (where contestee)::integer,
         count(*) filter (where genre = 'd')::integer,
         min(le)
    from attente
$$;

-- Se connecter ensuite sur le même appareil : demandes et voix suivent, comme les signalements.
create or replace function public.rattacher_anonyme(p_jeton text) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
  ancien uuid;
  n integer;
begin
  if not public.est_membre() or not exists (select 1 from public.profiles where id = auth.uid()) then
    raise exception 'compte requis' using errcode = '42501';
  end if;
  delete from public.anon_claims
   where token_hash = encode(extensions.digest(coalesce(p_jeton, ''), 'sha256'), 'hex')
     and expires_at > now()
  returning anon_id into ancien;
  if ancien is null or ancien = auth.uid() then return 0; end if;
  update public.reports set user_id = auth.uid() where user_id = ancien;
  get diagnostics n = row_count;
  -- Une note déjà donnée avec le compte l'emporte. L'autre s'en va : une session effacée laisse ses
  -- notes sans lien vers personne, et la même personne compterait deux fois dans la moyenne.
  delete from public.ratings r
   where r.user_id = ancien
     and exists (select 1 from public.ratings c
                  where c.recipe_id = r.recipe_id and c.user_id = auth.uid());
  update public.ratings set user_id = auth.uid() where user_id = ancien;
  update public.recipe_requests set user_id = auth.uid() where user_id = ancien;
  -- Déjà votée avec le compte : la voix sans compte ne compte pas deux fois.
  delete from public.recipe_request_votes v
   where v.user_id = ancien
     and exists (select 1 from public.recipe_request_votes w
                  where w.request_id = v.request_id and w.user_id = auth.uid());
  update public.recipe_request_votes set user_id = auth.uid() where user_id = ancien;
  delete from auth.users where id = ancien and is_anonymous;
  perform public.journaliser('rattachement', ancien::text, jsonb_build_object('signalements', n));
  return n;
end
$$;

revoke execute on function
  public.voix_de(uuid), public.demande_suivie(uuid), public.recette_nommee(text),
  public.demander_recette(text, text, text), public.voter_demande(uuid, boolean),
  public.ardoise(), public.mes_demandes(), public.demandes_relecture(),
  public.decider_demande(uuid, text, uuid, uuid, text), public.resume_relecture()
  from public, anon, authenticated;
grant execute on function public.ardoise(), public.resume_relecture() to anon, authenticated;
grant execute on function
  public.demander_recette(text, text, text), public.voter_demande(uuid, boolean),
  public.mes_demandes(), public.demandes_relecture(),
  public.decider_demande(uuid, text, uuid, uuid, text)
  to authenticated;
