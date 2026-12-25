-- Retour arrière de 20261225090000_mon_compte.sql. Les dates de dernière visite
-- sont perdues.
drop trigger profiles_nom_reserve on public.profiles;
drop function public.refuser_nom_reserve();
drop function public.nom_reserve(text);
drop function public.limiter_compte(text);
drop function public.resume_compte();
drop function public.mes_donnees();
create or replace function public.supprimer_mon_compte() returns void
language plpgsql security definer set search_path = ''
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'connexion requise' using errcode = '42501';
  end if;
  delete from auth.users where id = moi;
end
$$;
drop function public.effacer_compte(uuid, text);
drop function public.noter_visite();
alter table public.profiles drop column vu_le, drop column inactif_averti_le;
