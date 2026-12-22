## Quoi et pourquoi

<!-- Une ou deux phrases. Le ticket concerné, s'il y en a un. Pour un écran : une capture à 390 px. -->

## Comment c'est vérifié

- [ ] `npm run check` passe (types, lint, format, traductions, dépendances, tests)
- [ ] Parcours concernés joués (`npm run test:e2e`), ou expliquer pourquoi non
- [ ] Écran modifié : vu sur téléphone (390 px), en clair et en sombre, et au clavier
- [ ] Textes dans `messages/fr.json` et `messages/en.json`

## Sécurité

- [ ] Aucun secret, aucune donnée personnelle, aucun fichier `.env` dans le diff
- [ ] Entrées validées côté serveur ; droits vérifiés côté serveur et dans la base
- [ ] Nouvelle dépendance ou nouveau domaine dans la CSP ? Justifié dans `DECISIONS.md`
