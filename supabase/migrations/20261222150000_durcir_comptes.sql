-- Défense en profondeur avant l'ouverture du code. Le site ne permet déjà rien de tout ça : ces
-- règles tiennent aussi si quelqu'un appelle directement l'API de la base avec sa propre session.

-- 1. Profil : à la création, on ne choisit que son pseudo, sa langue et la date de la case
-- « 15 ans ». Avant, `created_at` pouvait être antidaté, ce qui évitait la relecture des comptes
-- de moins de 7 jours, et `regles_ok_le` rempli sans accepter les règles.
revoke insert on public.profiles from authenticated;
grant insert (id, pseudo, langue, age_ok_le) on public.profiles to authenticated;

-- 2. Carnet : 2 000 éléments et 2 Mo par compte, même sans passer par `fusionner_carnet`.
create or replace function public.limiter_carnet() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (
    select 1
      from public.user_items i
     where i.user_id in (select distinct n.user_id from nouvelles n)
     group by i.user_id
    having count(*) > 2000 or sum(pg_column_size(i.v)) > 2000000
  ) then
    raise exception 'carnet trop grand' using errcode = '54000';
  end if;
  return null;
end
$$;

revoke execute on function public.limiter_carnet() from public, anon, authenticated;

drop trigger if exists user_items_limite_ajout on public.user_items;
create trigger user_items_limite_ajout after insert on public.user_items
  referencing new table as nouvelles
  for each statement execute function public.limiter_carnet();

drop trigger if exists user_items_limite_changement on public.user_items;
create trigger user_items_limite_changement after update on public.user_items
  referencing new table as nouvelles
  for each statement execute function public.limiter_carnet();

-- 3. Sources d'une proposition : leur taille est bornée, comme celle de la fiche.
alter table public.proposals drop constraint if exists proposals_sources_taille;
alter table public.proposals
  add constraint proposals_sources_taille check (pg_column_size(sources) <= 50000);

-- 4. Versions publiées : l'identifiant de compte de l'auteur n'est plus lisible. L'historique
-- montre le pseudo, par `historique_fiche`.
revoke select on public.recipe_versions from anon, authenticated;
grant select (id, recipe_id, reason, content, sources, content_hash, verified, proposal_id,
              created_at, updated_at)
  on public.recipe_versions to anon, authenticated;
