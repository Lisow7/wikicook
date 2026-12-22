-- Étoiles (pgTAP, jalon 5, planche E3) : moyenne publique dès 3 avis, une note par personne.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email, is_anonymous) values
  ('00000000-0000-0000-0000-0000000000a4', null, true),
  ('00000000-0000-0000-0000-0000000000b4', null, true),
  ('00000000-0000-0000-0000-0000000000c4', null, true);
insert into public.regions (id, position, name_fr, name_en) values ('essai4', 96, 'Essai', 'Test');
insert into public.recipes (slug, region_id, servings, prep_min, cook_min, level, price)
  values ('dal-note', 'essai4', 4, 10, 40, 'easy', 1);

create function pg_temp.qui(p uuid) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p, 'role', 'authenticated', 'is_anonymous', true)::text, true);
$$;
create function pg_temp.fiche() returns uuid language sql as $$ select id from public.recipes where slug = 'dal-note' $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000a4');
select lives_ok($$select public.noter(pg_temp.fiche(), 5::smallint, array['facile'])$$, 'une session anonyme note');
select lives_ok($$select public.noter(pg_temp.fiche(), 4::smallint, '{}')$$, 'et change sa note');
select pg_temp.qui('00000000-0000-0000-0000-0000000000b4');
select public.noter(pg_temp.fiche(), 3::smallint, '{}');

set local role anon;
select is((select count(*)::integer from public.notes_publiques() where slug = 'dal-note'), 0,
  'pas de moyenne publique avec 2 avis');

set local role authenticated;
select pg_temp.qui('00000000-0000-0000-0000-0000000000c4');
select public.noter(pg_temp.fiche(), 5::smallint, '{}');

set local role anon;
select is((select avis from public.notes_publiques() where slug = 'dal-note'), 3,
  'dès 3 avis, une note par personne');
select is((select moyenne from public.notes_publiques() where slug = 'dal-note'), 4.0::numeric,
  'moyenne arrondie au dixième');

select * from finish();
rollback;
