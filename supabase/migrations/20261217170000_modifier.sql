-- Modifier une fiche (planche J5 C3-C4) : ce qui sera relu, montré pendant la saisie. Même
-- calcul que l'envoi (`classer_modification`), sans rien écrire. Réservé aux comptes.
create function public.apercu_modification(p_recette uuid, p_contenu jsonb)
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
  if exists (select 1 from public.profiles p where p.id = auth.uid() and p.created_at > now() - interval '7 days') then
    cl.categories := array_append(cl.categories, 'nouveau_compte');
  end if;
  categories := cl.categories;
  alerts := cl.alerts;
  urgency := cl.urgency;
  return next;
end
$$;

revoke execute on function public.apercu_modification(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.apercu_modification(uuid, jsonb) to authenticated;
