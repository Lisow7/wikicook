-- Mon compte (planche du 2026-12-25) : noms réservés, chiffres du compte, export complet et
-- suppression qui ne laisse ni proposition en attente, ni wiki sans administrateur.

-- 1. Noms réservés : personne ne se fait passer pour l'équipe. Comparaison sans accents, sans
-- casse, sans signes, et avec les chiffres et lettres cyrilliques qui imitent une lettre latine.
create function public.nom_reserve(p_nom text) returns boolean
language sql immutable set search_path = ''
as $$
  with lettres as (
    select translate(normalize(lower(coalesce(p_nom, '')), nfkc),
      'àâäáãåçéèêëíìîïñóòôöõúùûüýÿ' || '01345' || 'асеорхуікмвнт',
      'aaaaaaceeeeiiiinooooouuuuyy' || 'oieas' || 'aceopxyikmbht') as n
  ), formes as (
    select regexp_replace(n, '[^a-z]+', '', 'g') as colle,
           btrim(regexp_replace(n, '[^a-z]+', ' ', 'g')) as mots
      from lettres
  )
  select colle like '%wikicook%'
      or colle in ('equipe', 'lequipe', 'team', 'theteam', 'staff', 'support', 'contact', 'root',
                   'system', 'systeme', 'ancienmembre', 'formermember')
      or mots ~ '(^| )(admin|moderat(eu|ri|io|or)|relect(eu|ri)|offici(el|al)|webmaster)'
    from formes
$$;

create function public.refuser_nom_reserve() returns trigger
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

create trigger profiles_nom_reserve before insert or update of pseudo on public.profiles
  for each row execute function public.refuser_nom_reserve();

-- 2. La dernière visite, au jour près, sans l'heure : elle dit si un compte sert encore. La fin d'une
-- session efface ses dates chez Supabase, et la dernière connexion peut être bien plus vieille.
alter table public.profiles
  add column vu_le date not null default current_date,
  add column inactif_averti_le timestamptz;

create function public.noter_visite() returns void
language sql security definer set search_path = ''
as $$
  update public.profiles set vu_le = current_date where id = auth.uid() and vu_le < current_date
$$;

-- 3. Limites des gestes du compte : un code envoyé à une adresse, ou essayé, ne se répète pas.
create function public.limiter_compte(p_action text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.est_membre() then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  case p_action
    when 'nom' then perform public.consommer_limite('compte_nom', 10, interval '1 day');
    when 'adresse' then perform public.consommer_limite('compte_adresse', 5, interval '1 hour');
    when 'code' then perform public.consommer_limite('compte_code', 10, interval '1 hour');
    else raise exception 'action inconnue' using errcode = '22023';
  end case;
end
$$;

-- 4. Les chiffres de « Mon compte » et de la page de suppression. Rien d'autre que les siens.
create function public.resume_compte() returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'favoris', (select count(*) from public.user_items i
                 where i.user_id = p.id and i.cle like 'favori:%' and i.v is not null),
    'collections', (select count(*) from public.user_items i
                     where i.user_id = p.id and i.cle like 'collection:%' and i.v is not null),
    'cuisines', (select count(*) from public.user_items i
                  where i.user_id = p.id and i.cle like 'cuisine:%' and i.v is not null),
    'publiees', (select count(*) from public.proposals x
                  where x.author_id = p.id and x.status = 'published'),
    'attente', (select count(*) from public.proposals x
                 where x.author_id = p.id and x.status in ('pending', 'asked')),
    'signalements', (select count(*) from public.reports r where r.user_id = p.id),
    'notes', (select count(*) from public.ratings n where n.user_id = p.id),
    'seul_admin', p.role = 'admin'
                  and not exists (select 1 from public.profiles a where a.role = 'admin' and a.id <> p.id))
    from public.profiles p
   where p.id = auth.uid()
$$;

-- 5. Mes données (RGPD, art. 15 et 20) : tout ce que la base garde sur la personne connectée, sauf
-- le jeton de désinscription et les clés de session, qui sont des secrets.
create function public.mes_donnees() returns jsonb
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

-- 6. Effacer un compte. Interne : appelé par la personne elle-même ou par la purge de nuit.
--  - ses textes jamais publiés partent avec elle, et les décisions qui portaient dessus ;
--  - ses modifications publiées restent, signées « ancien membre » (licence CC BY-SA) ;
--  - ses signalements et ses notes restent sans lien vers elle, avec leur code de suivi.
create function public.effacer_compte(p_id uuid, p_raison text) returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.reports r set tracking_code = public.code_suivi(p_id)
   where r.user_id = p_id and r.tracking_code is null;
  delete from public.reviews w using public.proposals x
   where w.proposal_id = x.id and x.author_id = p_id and x.version_id is null;
  delete from public.proposals x where x.author_id = p_id and x.version_id is null;
  delete from auth.users where id = p_id;
  insert into public.audit_log (actor_id, action, target, details)
  values (null, 'compte_efface', null, jsonb_build_object('raison', p_raison));
end
$$;

create or replace function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  if public.mon_role() = 'admin' then
    -- Deux administrateurs qui partent au même instant : le second attend, puis se voit seul.
    perform 1 from public.profiles where role = 'admin' order by id for update;
    if not exists (select 1 from public.profiles where role = 'admin' and id <> moi) then
      raise exception 'seul administrateur' using errcode = '55000';
    end if;
  end if;
  perform public.effacer_compte(moi, 'demande');
end
$$;

revoke execute on function public.nom_reserve(text), public.refuser_nom_reserve(),
  public.noter_visite(), public.limiter_compte(text), public.resume_compte(),
  public.mes_donnees(), public.effacer_compte(uuid, text), public.supprimer_mon_compte()
  from public, anon, authenticated;
grant execute on function public.noter_visite(), public.limiter_compte(text),
  public.resume_compte(), public.mes_donnees(), public.supprimer_mon_compte() to authenticated;
