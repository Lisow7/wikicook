-- Retour arrière de 20261225100000_comptes_inactifs.sql : plus aucun compte inactif n'est effacé. La clé
-- des tâches est à poser de nouveau.
create or replace function public.purger_donnees(p_maintenant timestamptz default now())
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  anonymes integer;
  abandons integer;
  contacts integer;
  jetons integer;
  compteurs integer;
  ids uuid[];
begin
  -- Sessions sans compte inactives depuis 30 jours (dernière connexion ou dernier rafraîchissement).
  select coalesce(array_agg(u.id), '{}') into ids
      from auth.users u
     where u.is_anonymous
       and greatest(u.created_at, coalesce(u.last_sign_in_at, u.created_at),
                    coalesce((select max(coalesce(s.refreshed_at, s.updated_at, s.created_at))
                                from auth.sessions s where s.user_id = u.id), u.created_at))
           < p_maintenant - interval '30 days';
  update public.reports r set tracking_code = public.code_suivi(r.user_id)
   where r.user_id = any (ids) and r.tracking_code is null;
  delete from auth.users where id = any (ids);
  get diagnostics anonymes = row_count;

  -- Connexion commencée (Google, Discord, e-mail) mais compte jamais créé (case « 15 ans »).
  delete from auth.users u
   where not u.is_anonymous
     and u.created_at < p_maintenant - interval '24 hours'
     and not exists (select 1 from public.profiles p where p.id = u.id);
  get diagnostics abandons = row_count;

  -- Signalements illicites : le contact n'est gardé qu'un an après la décision (preuve, DSA).
  update public.reports
     set reporter_name = null, reporter_email = null, contact_purged_at = p_maintenant
   where kind = 'illegal' and contact_purged_at is null
     and decided_at < p_maintenant - interval '1 year';
  get diagnostics contacts = row_count;

  delete from public.anon_claims where expires_at < p_maintenant;
  get diagnostics jetons = row_count;
  delete from public.rate_counters where window_start < p_maintenant - interval '2 days';
  get diagnostics compteurs = row_count;

  insert into public.audit_log (actor_id, action, target, details)
  values (null, 'purge', null, jsonb_build_object(
    'anonymes', anonymes, 'abandons', abandons, 'contacts', contacts,
    'jetons', jetons, 'compteurs', compteurs));
  return jsonb_build_object('anonymes', anonymes, 'abandons', abandons, 'contacts', contacts,
                            'jetons', jetons, 'compteurs', compteurs);
end
$$;
drop function public.inactif_prevenu(text, uuid);
drop function public.inactifs_a_prevenir(text);
drop function public.controler_cle_taches(text);
drop function public.definir_cle_taches(text);
drop table public.task_keys;
drop function public.derniere_visite(uuid);
