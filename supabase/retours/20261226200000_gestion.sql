-- Retour arrière de 20261226200000_gestion.sql. Les avertissements, suspensions et contestations sont
-- perdus. Les recettes retirées et les versions masquées redeviennent visibles : les traiter avant.
select cron.unschedule('purge-des-mesures');
drop trigger proposals_ecriture on public.proposals;
drop trigger recipe_requests_ecriture on public.recipe_requests;
drop trigger recipe_request_votes_ecriture on public.recipe_request_votes;
drop trigger ratings_ecriture on public.ratings;
drop trigger reports_ecriture on public.reports;
drop trigger profiles_ecriture on public.profiles;
drop trigger search_entries_retirees on public.search_entries;
drop function public.etat_du_site(), public.recettes_retirees(), public.mes_mesures(),
  public.lire_mesure(uuid), public.regler_contributions(text),
  public.publier_annonce(text, text, text, timestamptz), public.avertir_compte(uuid, text),
  public.suspendre_compte(uuid, text, integer, boolean), public.lever_suspension(uuid),
  public.renommer_compte(uuid, text), public.masquer_version(uuid, text),
  public.demasquer_version(uuid), public.retirer_recette(uuid, text), public.remettre_recette(uuid),
  public.decider_recours(uuid, boolean, text), public.gestion(), public.comptes_moderes(text),
  public.compte_modere(uuid), public.ecrits_du_compte(uuid), public.contenus_retires(),
  public.cible_moderation(text, text, uuid), public.recours_mesures(),
  public.journal_decisions(bigint), public.avis_mesure(uuid), public.purger_mesures(timestamptz),
  public.compte_visable(uuid), public.controler_ecriture(), public.ignorer_recette_retiree(),
  public.historique_fiche(text, text);

create or replace function public.refuser_nom_reserve() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.role = 'member' and public.nom_reserve(new.pseudo)
     and (tg_op = 'INSERT' or new.pseudo is distinct from old.pseudo) then
    raise exception 'nom réservé à l''équipe du site' using errcode = '23514';
  end if;
  return new;
end
$$;

create or replace function public.proposer_modification(
  p_recette uuid, p_base uuid, p_contenu jsonb, p_sources jsonb, p_motif text
) returns table (proposal_id uuid, status text, version_id uuid, categories text[], alerts jsonb)
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  prof record;
  rec record;
  avant jsonb;
  cl record;
  prop uuid;
  ver uuid;
  verifiee boolean;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into prof from public.profiles where id = moi;
  if not found or prof.regles_ok_le is null then
    raise exception 'acceptez d''abord les règles de la communauté' using errcode = '42501';
  end if;
  perform public.consommer_limite('modifier', case when public.compte_recent(prof.created_at, prof.role) then 10 else 60 end, interval '1 hour');

  select * into rec from public.recipes where id = p_recette for update;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  if rec.current_version_id is distinct from p_base then
    raise exception 'la fiche a changé depuis le début de votre modification' using errcode = '40001';
  end if;
  perform public.verifier_contenu(p_contenu);
  if (p_contenu ->> 'slug') is distinct from rec.slug or (p_contenu ->> 'region') is distinct from rec.region_id then
    raise exception 'l''adresse et la région d''une fiche ne se changent pas ici' using errcode = '22023';
  end if;
  if jsonb_typeof(p_sources) <> 'array' or jsonb_array_length(p_sources) not between 1 and 20 then
    raise exception 'au moins une source' using errcode = '22023';
  end if;

  select content into avant from public.recipe_versions where id = p_base;
  -- Compte de moins de 7 jours : pas de nouveau lien vers un autre site (CA9.1b, planche J5).
  -- Les sources déjà présentes restent modifiables.
  if public.compte_recent(prof.created_at, prof.role) and exists (
    select 1 from jsonb_array_elements(p_sources) s
    where coalesce(s ->> 'url', '') <> ''
      and (s ->> 'url') not in (
        select coalesce(b ->> 'url', '')
        from public.recipe_versions v, jsonb_array_elements(coalesce(v.sources, '[]')) b
        where v.id = p_base)
  ) then
    raise exception 'un compte de moins de 7 jours ne peut pas ajouter de lien' using errcode = '22023';
  end if;
  if avant = p_contenu and avant -> 'sources' = p_sources then
    raise exception 'rien n''a changé' using errcode = '22023';
  end if;

  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if public.compte_recent(prof.created_at, prof.role) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
    if cl.urgency = 4 then cl.urgency := 3; end if;
  end if;

  insert into public.proposals (recipe_id, base_version_id, author_id, reason, content, sources,
                                categories, alerts, urgency)
  values (p_recette, p_base, moi, btrim(p_motif), p_contenu, p_sources,
          cl.categories, cl.alerts, cl.urgency)
  returning id into prop;

  if cardinality(cl.categories) = 0 then
    -- Petite correction : publiée tout de suite. Une fiche vérifiée le reste.
    select v.verified into verifiee from public.recipe_versions v where v.id = p_base;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p_recette, moi, btrim(p_motif), p_contenu, p_sources, public.empreinte(p_contenu || jsonb_build_object('sources', p_sources, 'proposition', prop)),
            coalesce(verifiee, false), prop)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver where id = prop;
    perform public.appliquer_version(ver);
  else
    perform public.recalculer_statut(p_recette);
  end if;

  proposal_id := prop;
  status := case when ver is null then 'pending' else 'published' end;
  version_id := ver;
  categories := cl.categories;
  alerts := cl.alerts;
  return next;
end
$$;

create or replace function public.apercu_modification(p_recette uuid, p_contenu jsonb)
returns table (categories text[], alerts jsonb, urgency smallint)
language plpgsql stable security definer set search_path = ''
as $$
declare
  rec record;
  avant jsonb;
  cl record;
begin
  if not public.est_membre() then
    raise exception 'un compte est nécessaire pour modifier' using errcode = '42501';
  end if;
  select * into rec from public.recipes where id = p_recette;
  if not found then raise exception 'fiche inconnue' using errcode = 'P0002'; end if;
  select content into avant from public.recipe_versions where id = rec.current_version_id;
  select * into cl from public.classer_modification(avant, p_contenu, rec.sensitive);
  if exists (select 1 from public.profiles p where p.id = auth.uid() and public.compte_recent(p.created_at, p.role)) then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
  end if;
  categories := cl.categories;
  alerts := cl.alerts;
  urgency := cl.urgency;
  return next;
end
$$;

create or replace function public.decider_proposition(p_id uuid, p_decision text, p_motif text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  p record;
  rec record;
  ver uuid;
  garde boolean;
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  if p_decision not in ('validated', 'asked', 'refused') then
    raise exception 'décision inconnue' using errcode = '22023';
  end if;
  if p_decision <> 'validated' and char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into p from public.proposals where id = p_id for update;
  if not found or p.status not in ('pending', 'asked') then
    raise exception 'proposition introuvable ou déjà traitée' using errcode = 'P0002';
  end if;
  select * into rec from public.recipes where id = p.recipe_id for update;

  -- Le trigger refuse ici une auto-relecture interdite, avant tout changement.
  insert into public.reviews (proposal_id, reviewer_id, decision, reason)
  values (p_id, auth.uid(), p_decision, nullif(btrim(coalesce(p_motif, '')), ''));

  if p_decision = 'validated' then
    if rec.current_version_id is distinct from p.base_version_id then
      raise exception 'la fiche a changé depuis cette proposition' using errcode = '40001';
    end if;
    -- Relue pour autre chose que « compte récent » (allergène, cuisson, dose…) : la fiche entière est
    -- à vérifier de nouveau. Sinon elle garde son état.
    select v.verified and p.categories <@ array['nouveau_compte'] into garde
      from public.recipe_versions v where v.id = p.base_version_id;
    insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash,
                                        verified, proposal_id)
    values (p.recipe_id, p.author_id, p.reason, p.content, p.sources,
            public.empreinte(p.content || jsonb_build_object('sources', p.sources, 'proposition', p_id)),
            garde, p_id)
    returning id into ver;
    update public.proposals set status = 'published', version_id = ver, decided_by = auth.uid(),
           decided_at = now(), decision_reason = nullif(btrim(coalesce(p_motif, '')), '')
     where id = p_id;
    perform public.appliquer_version(ver);
  else
    update public.proposals set status = case p_decision when 'asked' then 'asked' else 'refused' end,
           decided_by = auth.uid(), decided_at = now(), decision_reason = btrim(p_motif)
     where id = p_id;
    perform public.recalculer_statut(p.recipe_id);
  end if;

  perform public.journaliser('proposition_' || p_decision, p_id::text,
    jsonb_build_object('fiche', rec.slug, 'auto', p.author_id = auth.uid()));
  return ver;
end
$$;

create or replace function public.restaurer_version(p_version uuid, p_motif text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v record;
  ver uuid;
begin
  if not public.est_relecteur() then raise exception 'réservé aux relecteurs' using errcode = '42501'; end if;
  if char_length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'un motif est obligatoire' using errcode = '22023';
  end if;
  select * into v from public.recipe_versions where id = p_version;
  if not found then raise exception 'version inconnue' using errcode = 'P0002'; end if;
  perform 1 from public.recipes where id = v.recipe_id for update;
  insert into public.reviews (version_id, reviewer_id, decision, reason)
  values (p_version, auth.uid(), 'restored', btrim(p_motif));
  insert into public.recipe_versions (recipe_id, author_id, reason, content, sources, content_hash, verified)
  values (v.recipe_id, auth.uid(), btrim(p_motif), v.content, v.sources,
          public.empreinte(v.content || jsonb_build_object('sources', v.sources, 'restauree', now())), false)
  returning id into ver;
  perform public.appliquer_version(ver);
  perform public.journaliser('version_restauree', p_version::text, jsonb_build_object('nouvelle', ver));
  return ver;
end
$$;

create or replace function public.fiches_a_verifier()
returns table (
  recette uuid, version uuid, region text, slug text, titre text,
  numero integer, sources integer, depuis timestamptz, a_moi boolean
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select r.id, v.id, r.region_id, r.slug,
         coalesce(v.content ->> 'titre', r.slug),
         (select count(*)::integer from public.recipe_versions w
           where w.recipe_id = r.id and w.created_at <= v.created_at),
         jsonb_array_length(v.sources),
         v.created_at,
         v.author_id is not distinct from auth.uid()
    from public.recipes r
    join public.recipe_versions v on v.id = r.current_version_id
   where not v.verified
   order by v.created_at, r.slug;
end
$$;

create or replace function public.publiees_sans_relecture()
returns table (
  id uuid, region text, slug text, titre text, auteur text, publiee_le timestamptz,
  version_avant uuid, actuelle boolean, a_moi boolean, avant jsonb, apres jsonb
)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select p.id, r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug),
         coalesce(pr.pseudo, 'ancien membre'), v.created_at,
         b.id, r.current_version_id = v.id,
         p.author_id is not distinct from auth.uid(),
         b.content, v.content
    from public.proposals p
    join public.recipes r on r.id = p.recipe_id
    join public.recipe_versions v on v.id = p.version_id
    join public.recipe_versions b on b.id = p.base_version_id
    left join public.profiles pr on pr.id = p.author_id
   where p.status = 'published'
     and v.created_at > now() - interval '7 days'
     and not exists (select 1 from public.reviews w where w.proposal_id = p.id)
     and not exists (
       select 1 from public.recipe_versions s
        where s.recipe_id = p.recipe_id and s.created_at > v.created_at
          and (s.content = b.content or (s.verified and s.proposal_id is null)))
   order by v.created_at desc
   limit 20;
end
$$;

create or replace function public.version_fiche(p_version uuid)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select content from public.recipe_versions where id = p_version
$$;

create or replace function public.historique_fiche(p_region text, p_slug text)
returns table (
  genre text, id uuid, numero integer, cree_le timestamptz, auteur text, importee boolean,
  motif text, verifiee boolean, courante boolean, statut text
)
language sql stable security definer set search_path = ''
as $$
  with r as (
    select id, current_version_id from public.recipes where region_id = p_region and slug = p_slug
  ), v as (
    select v.*, row_number() over (order by v.created_at, v.id)::integer as n
      from public.recipe_versions v join r on r.id = v.recipe_id
  )
  select 'version', v.id, v.n, v.created_at, pr.pseudo,
         v.author_id is null and v.reason like 'Import%', v.reason, v.verified,
         v.id = (select current_version_id from r), null
    from v left join public.profiles pr on pr.id = v.author_id
  union all
  select 'proposition', null, null, p.created_at, null, false, null, false, false, p.status
    from public.proposals p join r on r.id = p.recipe_id
   where p.status in ('pending', 'asked')
  order by 4 desc
$$;

create or replace function public.mes_donnees() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'compte', jsonb_build_object(
      'id', u.id, 'email', u.email, 'cree_le', u.created_at, 'derniere_connexion', u.last_sign_in_at,
      'recu_du_fournisseur', u.raw_user_meta_data),
    'connexions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'fournisseur', i.provider, 'email', i.email, 'ajoutee_le', i.created_at,
               'derniere_utilisation', i.last_sign_in_at, 'recu', i.identity_data) order by i.created_at)
        from auth.identities i where i.user_id = u.id), '[]'::jsonb),
    'sessions', coalesce((
      select jsonb_agg(jsonb_build_object(
               'ouverte_le', s.created_at, 'derniere_utilisation', coalesce(s.refreshed_at, s.updated_at))
               order by s.created_at)
        from auth.sessions s where s.user_id = u.id), '[]'::jsonb),
    'profil', (
      select jsonb_build_object(
               'pseudo', p.pseudo, 'langue', p.langue, 'role', p.role, 'cree_le', p.created_at,
               'quinze_ans_le', p.age_ok_le, 'regles_acceptees_le', p.regles_ok_le,
               'derniere_visite', p.vu_le, 'averti_inactif_le', p.inactif_averti_le,
               'emails', jsonb_build_object('signalement', p.avis_signalement,
                                            'modifications', p.avis_modifications))
        from public.profiles p where p.id = u.id),
    'carnet', coalesce((
      select jsonb_agg(jsonb_build_object('cle', i.cle, 'v', i.v, 't', i.t, 'updated_at', i.updated_at)
                       order by i.cle)
        from public.user_items i where i.user_id = u.id), '[]'::jsonb),
    'modifications', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', x.id, 'region', r.region_id, 'slug', r.slug,
               'titre', coalesce(x.content ->> 'titre', r.slug), 'statut', x.status, 'motif', x.reason,
               'reponse', x.decision_reason, 'contestation', x.appeal, 'contestee_le', x.appealed_at,
               'cree_le', x.created_at, 'decidee_le', x.decided_at,
               'contenu', x.content, 'sources', x.sources) order by x.created_at)
        from public.proposals x join public.recipes r on r.id = x.recipe_id
       where x.author_id = u.id), '[]'::jsonb),
    'signalements', coalesce((
      select jsonb_agg(jsonb_build_object(
               'numero', s.number, 'genre', s.kind, 'region', r.region_id, 'slug', r.slug,
               'endroit', s.target, 'type', coalesce(s.error_type, s.illegal_type), 'ecrit', s.written,
               'juste', s.correct, 'comment', to_jsonb(s.how), 'explication', s.explanation,
               'nom', s.reporter_name, 'email', s.reporter_email, 'statut', s.status, 'reponse', s.reply,
               'contestation', s.appeal, 'contestee_le', s.appealed_at,
               'cree_le', s.created_at, 'decide_le', s.decided_at) order by s.created_at)
        from public.reports s left join public.recipes r on r.id = s.recipe_id
       where s.user_id = u.id), '[]'::jsonb),
    'notes', coalesce((
      select jsonb_agg(jsonb_build_object(
               'region', r.region_id, 'slug', r.slug, 'etoiles', n.stars, 'motifs', to_jsonb(n.reasons),
               'cree_le', n.created_at, 'modifiee_le', n.updated_at) order by n.created_at)
        from public.ratings n join public.recipes r on r.id = n.recipe_id
       where n.user_id = u.id), '[]'::jsonb),
    'relectures', coalesce((
      select jsonb_agg(jsonb_build_object(
               'decision', w.decision, 'motif', w.reason, 'le', w.created_at) order by w.created_at)
        from public.reviews w where w.reviewer_id = u.id), '[]'::jsonb),
    'journal', coalesce((
      select jsonb_agg(jsonb_build_object('action', a.action, 'le', a.created_at) order by a.id)
        from public.audit_log a where a.actor_id = u.id), '[]'::jsonb))
    from auth.users u
   where u.id = auth.uid() and not coalesce(u.is_anonymous, false)
$$;

create or replace function public.contester(p_genre text, p_id uuid, p_texte text) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  texte text := btrim(coalesce(p_texte, ''));
  fiche uuid;
  fil text;
begin
  if auth.uid() is null then raise exception 'session requise' using errcode = '42501'; end if;
  if p_genre not in ('proposition', 'signalement') or char_length(texte) not between 3 and 1000 then
    raise exception 'dites pourquoi, en 3 à 1000 caractères' using errcode = '22023';
  end if;
  perform public.consommer_limite('contester', 5, interval '1 day');
  if p_genre = 'proposition' then
    update public.proposals set status = 'pending', appeal = texte, appealed_at = now()
     where id = p_id and author_id = auth.uid() and status = 'refused' and appealed_at is null
       and decided_at > now() - interval '180 days'
    returning recipe_id into fiche;
  else
    update public.reports set status = 'received', appeal = texte, appealed_at = now()
     where id = p_id and user_id = auth.uid() and status = 'refused' and appealed_at is null
       and decided_at > now() - interval '180 days'
    returning id, discord_thread_id into fiche, fil;
  end if;
  if fiche is null then
    raise exception 'rien à contester' using errcode = 'P0002';
  end if;
  perform public.journaliser(p_genre || '_contestation', p_id::text, '{}'::jsonb);
  return fil;
end
$$;

create or replace function public.resume_relecture()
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

revoke execute on function public.historique_fiche(text, text) from public, anon, authenticated;
grant execute on function public.historique_fiche(text, text) to anon, authenticated;

drop function public.tout_relire(), public.est_suspendu(uuid), public.exiger_admin(),
  public.numero_version(uuid);
drop table public.account_measures;
drop function public.clore_recours();
drop table public.site_settings;

update public.reports set error_type = 'autre' where error_type in ('definition', 'remplacement');
alter table public.reports drop constraint reports_error_type_check;
alter table public.reports add constraint reports_error_type_check check (error_type in (
  'quantite', 'temps', 'temperature', 'ingredient', 'allergene', 'etape', 'nom', 'source', 'autre'));

drop policy "recettes en ligne lisibles par tous" on public.recipes;
create policy "recettes lisibles par tous" on public.recipes
  for select to anon, authenticated using (true);
drop policy "versions en ligne lisibles par tous" on public.recipe_versions;
create policy "versions lisibles par tous" on public.recipe_versions
  for select to anon, authenticated using (true);
select public.recalculer_derives(id) from public.recipes where withdrawn_at is not null;
alter table public.recipes drop column withdrawn_at, drop column withdrawn_reason;
alter table public.recipe_versions drop column hidden_at, drop column hidden_reason;
