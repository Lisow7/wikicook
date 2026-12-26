-- Connexion par e-mail : les essais de code se comptent aussi par compte visé, en plus des limites de
-- Supabase.
--
-- 10 essais par quart d'heure et 30 par jour. Le lien reçu dans le même e-mail n'est pas concerné :
-- personne ne peut bloquer la connexion de quelqu'un d'autre en tapant de faux codes à sa place.
-- La réponse est la même qu'un compte existe ou non. Compteurs effacés par la purge de nuit.
create function public.essayer_code(p_email text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  vise uuid;
  l record;
  debut timestamptz;
  n integer;
begin
  select u.id into vise from auth.users u
   where lower(u.email) = lower(btrim(coalesce(p_email, ''))) and not coalesce(u.is_anonymous, false)
   order by u.created_at limit 1;
  if vise is null then return; end if;
  for l in
    select * from (values ('connexion_quart', 900, 10), ('connexion_jour', 86400, 30)) as x (action, secondes, maximum)
  loop
    debut := to_timestamp(floor(extract(epoch from now()) / l.secondes) * l.secondes);
    insert into public.rate_counters as c (user_id, action, window_start, hits)
    values (vise, l.action, debut, 1)
    on conflict (user_id, action, window_start) do update set hits = c.hits + 1
    returning hits into n;
    if n > l.maximum then
      raise exception 'limite atteinte' using errcode = '54001';
    end if;
  end loop;
end
$$;

-- Appelée par notre serveur avant d'ouvrir une session, donc sans session.
revoke execute on function public.essayer_code(text) from public, anon, authenticated;
grant execute on function public.essayer_code(text) to anon, authenticated;
