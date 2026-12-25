-- Retour arrière de 20261225120000_demandes.sql. Les demandes et leurs voix sont perdues.
drop function public.decider_demande(uuid, text, uuid, uuid, text);
drop function public.demandes_relecture();
drop function public.mes_demandes();
drop function public.ardoise();
drop function public.voter_demande(uuid, boolean);
drop function public.demander_recette(text, text, text);
drop function public.recette_nommee(text);
drop function public.demande_suivie(uuid);
drop function public.voix_de(uuid);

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
  -- Une note déjà donnée avec le compte l'emporte.
  insert into public.ratings (recipe_id, user_id, stars, reasons)
  select recipe_id, auth.uid(), stars, reasons from public.ratings where user_id = ancien
  on conflict (recipe_id, user_id) do nothing;
  delete from auth.users where id = ancien and is_anonymous;
  perform public.journaliser('rattachement', ancien::text, jsonb_build_object('signalements', n));
  return n;
end
$$;

drop function public.resume_relecture();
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
revoke execute on function public.resume_relecture() from public, anon, authenticated;
grant execute on function public.resume_relecture() to anon, authenticated;

drop table public.recipe_request_votes;
drop table public.recipe_requests;
