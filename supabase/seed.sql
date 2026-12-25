-- Données de départ pour la base locale et les tests uniquement (jamais en production).

-- L'ardoise : trois recettes demandées, dont une en cours d'écriture, et leurs voix.
-- Des plats absents de content/ : une recette publiée ne se demande plus.
insert into public.recipe_requests (id, name, country, status) values
  ('00000000-0000-4000-8000-00000000a001', 'Bún chả', 'Viêt Nam', 'listed'),
  ('00000000-0000-4000-8000-00000000a002', 'Acarajé', 'Brésil', 'listed'),
  ('00000000-0000-4000-8000-00000000a003', 'Causa limeña', 'Pérou', 'writing');
insert into public.recipe_request_votes (request_id, user_id)
  select id, null
    from (values ('00000000-0000-4000-8000-00000000a001'::uuid, 38),
                 ('00000000-0000-4000-8000-00000000a002'::uuid, 27),
                 ('00000000-0000-4000-8000-00000000a003'::uuid, 21)) as d (id, voix),
         generate_series(1, d.voix);
