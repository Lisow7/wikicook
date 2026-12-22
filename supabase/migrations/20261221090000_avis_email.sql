-- Jalon 6 : e-mails « mon signalement est corrigé » et « réponse à mes modifications »
-- (planche J6 A6-A7, CA8.5). Désactivés par défaut : la personne les active dans Réglages > E-mails.
-- Chaque e-mail porte un lien « ne plus recevoir » qui marche sans se connecter : il contient un
-- jeton aléatoire propre au compte (122 bits), qui ne permet que de désactiver ces e-mails.

alter table public.profiles
  add column avis_signalement boolean not null default false,
  add column avis_modifications boolean not null default false,
  add column avis_jeton uuid not null default gen_random_uuid();

create unique index profiles_avis_jeton_key on public.profiles (avis_jeton);

-- Chacun règle ses propres e-mails (RLS « chacun modifie son profil »). Le jeton, lui, ne bouge pas.
grant update (avis_signalement, avis_modifications) on public.profiles to authenticated;

-- Désinscription en un clic (lien de l'e-mail et en-tête List-Unsubscribe, RFC 8058).
-- Renvoie vrai si le jeton correspond à un compte. Ne dit rien d'autre.
create function public.se_desabonner(p_jeton uuid, p_quoi text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  if p_quoi is null or p_quoi not in ('signalement', 'modifications', 'tout') then
    raise exception 'type inconnu' using errcode = '22023';
  end if;
  update public.profiles
     set avis_signalement = case when p_quoi in ('signalement', 'tout') then false else avis_signalement end,
         avis_modifications = case when p_quoi in ('modifications', 'tout') then false else avis_modifications end,
         updated_at = now()
   where avis_jeton = p_jeton;
  return found;
end
$$;

-- Ce qu'il faut pour écrire « votre signalement est corrigé », lu par le relecteur qui vient de le
-- traiter (5 minutes au plus), et seulement si la personne a activé cet e-mail. L'adresse ne sort
-- de la base que dans ce cas, vers notre serveur, qui l'envoie à Resend sans la garder.
create function public.avis_signalement(p_id uuid)
returns table (
  email text, langue text, jeton uuid, code text, region text, slug text, titre text,
  reponse text, traite_le timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select u.email::text, p.langue, p.avis_jeton,
         coalesce(public.code_suivi(s.user_id), s.tracking_code, '#' || s.number::text),
         r.region_id, r.slug, coalesce(v.content ->> 'titre', r.slug), s.reply, s.decided_at
    from public.reports s
    join public.profiles p on p.id = s.user_id
    join auth.users u on u.id = s.user_id
    left join public.recipes r on r.id = s.recipe_id
    left join public.recipe_versions v on v.id = r.current_version_id
   where s.id = p_id
     and public.est_relecteur()
     and s.kind = 'error'
     and s.status = 'fixed'
     and s.decided_by = auth.uid()
     and s.decided_at > now() - interval '5 minutes'
     and p.avis_signalement
     and not coalesce(u.is_anonymous, false)
     and coalesce(u.email, '') <> ''
$$;

-- Même chose pour une proposition validée, refusée ou en question. Rien si le relecteur a
-- décidé de sa propre proposition.
create function public.avis_proposition(p_id uuid)
returns table (
  email text, langue text, jeton uuid, decision text, region text, slug text, titre text,
  motif text, decide_le timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select u.email::text, p.langue, p.avis_jeton,
         case x.status when 'published' then 'validated' else x.status end,
         r.region_id, r.slug, coalesce(v.content ->> 'titre', x.content ->> 'titre', r.slug),
         x.decision_reason, x.decided_at
    from public.proposals x
    join public.profiles p on p.id = x.author_id
    join auth.users u on u.id = x.author_id
    join public.recipes r on r.id = x.recipe_id
    left join public.recipe_versions v on v.id = r.current_version_id
   where x.id = p_id
     and public.est_relecteur()
     and x.status in ('published', 'asked', 'refused')
     and x.decided_by = auth.uid()
     and x.author_id is distinct from auth.uid()
     and x.decided_at > now() - interval '5 minutes'
     and p.avis_modifications
     and not coalesce(u.is_anonymous, false)
     and coalesce(u.email, '') <> ''
$$;

revoke execute on function public.se_desabonner(uuid, text) from public;
grant execute on function public.se_desabonner(uuid, text) to anon, authenticated;
revoke execute on function public.avis_signalement(uuid) from public, anon, authenticated;
revoke execute on function public.avis_proposition(uuid) from public, anon, authenticated;
grant execute on function public.avis_signalement(uuid) to authenticated;
grant execute on function public.avis_proposition(uuid) to authenticated;
