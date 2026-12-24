-- Contester une décision (planche « À faire », DSA art. 17 et 20) et résumé quotidien pour Discord.
-- Un refus se conteste une fois, pendant 6 mois : la demande revient dans la boîte avec le premier
-- motif, et le texte de la personne. La seconde décision est définitive.

alter table public.proposals
  add column appeal text check (appeal is null or char_length(appeal) between 3 and 1000),
  add column appealed_at timestamptz;
alter table public.reports
  add column appeal text check (appeal is null or char_length(appeal) between 3 and 1000),
  add column appealed_at timestamptz;

-- Conteste sa propre proposition refusée, ou son propre signalement classé. Renvoie le fil Discord
-- du signalement, s'il y en a un.
create function public.contester(p_genre text, p_id uuid, p_texte text) returns text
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

-- Ce que la personne a contesté, et ce qu'elle peut encore contester (« Ma participation »).
create function public.mes_recours()
returns table (genre text, id uuid, numero bigint, contestation text, contestable boolean)
language sql stable security definer set search_path = ''
as $$
  select 'proposition', p.id, null::bigint, p.appeal,
         p.status = 'refused' and p.appealed_at is null and p.decided_at > now() - interval '180 days'
    from public.proposals p
   where p.author_id = auth.uid() and (p.status = 'refused' or p.appealed_at is not null)
  union all
  select 'signalement', s.id, s.number, s.appeal,
         s.status = 'refused' and s.appealed_at is null and s.decided_at > now() - interval '180 days'
    from public.reports s
   where s.user_id = auth.uid() and (s.status = 'refused' or s.appealed_at is not null)
$$;

-- Pour la boîte : les contestations en attente, avec le premier motif. L'illicite reste à l'admin.
create function public.contestations()
returns table (id uuid, texte text, conteste_le timestamptz, premier_motif text, decide_le timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.est_relecteur() then
    raise exception 'réservé aux relecteurs' using errcode = '42501';
  end if;
  return query
  select p.id, p.appeal, p.appealed_at, p.decision_reason, p.decided_at
    from public.proposals p
   where p.appealed_at is not null and p.status = 'pending'
  union all
  select s.id, s.appeal, s.appealed_at, s.reply, s.decided_at
    from public.reports s
   where s.appealed_at is not null and s.status in ('received', 'in_progress')
     and (s.kind = 'error' or public.mon_role() = 'admin');
end
$$;

-- Le résumé du jour envoyé sur Discord : des nombres seulement, rien sur les personnes ni les
-- textes. Lisible sans session, car la tâche quotidienne du site n'en a pas.
create function public.resume_relecture()
returns table (propositions integer, signalements integer, contestations integer, depuis timestamptz)
language sql stable security definer set search_path = ''
as $$
  with attente as (
    select 'p' as genre, p.appealed_at is not null as contestee, coalesce(p.appealed_at, p.created_at) as le
      from public.proposals p where p.status = 'pending'
    union all
    select 's', s.appealed_at is not null, coalesce(s.appealed_at, s.created_at)
      from public.reports s where s.status in ('received', 'in_progress')
  )
  select count(*) filter (where genre = 'p' and not contestee)::integer,
         count(*) filter (where genre = 's' and not contestee)::integer,
         count(*) filter (where contestee)::integer,
         min(le)
    from attente
$$;

revoke execute on function public.contester(text, uuid, text), public.mes_recours(),
  public.contestations(), public.resume_relecture() from public, anon, authenticated;
grant execute on function public.contester(text, uuid, text), public.mes_recours(),
  public.contestations() to authenticated;
grant execute on function public.resume_relecture() to anon, authenticated;
