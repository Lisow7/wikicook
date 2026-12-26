/** L'article d'un ingrédient du lexique : « Remplacer l’ail », « la menthe », « les câpres ». */

/** Premiers mots féminins du lexique (le reste est masculin) ; un test garde la liste à jour. */
const FEMININS = new Set(
  "badiane betterave bière cacahuète cannelle cardamome carotte cassonade chapelure ciboule citronnelle coriandre courge courgette crème crevette farine fécule feuille fraise galette gélatine laitue levure menthe moule moutarde mozzarella noix pancetta patate pâte pistache poire pomme sauce saucisse semoule tomate tortilla vanille".split(
    " ",
  ),
);
/** Un « h » aspiré ou un « y » suivi d’une voyelle garde son article entier. */
const ASPIRES = /^(haricot|harissa|yaourt)/;

/** Un texte au milieu d'une phrase : sans majuscule au début (sauf un sigle) ni point à la fin. */
export function enIncise(texte: string, langue: string): string {
  const debut = /^\p{Lu}{2}/u.test(texte)
    ? texte
    : texte.charAt(0).toLocaleLowerCase(langue) + texte.slice(1);
  return debut.replace(/\.$/, "");
}

/** Dans une autre langue que le français, le nom seul : « Swap garlic ». */
export function avecArticle(nom: string, langue: string): string {
  const minuscule = nom.charAt(0).toLocaleLowerCase(langue) + nom.slice(1);
  if (langue !== "fr") return minuscule;
  const premier = minuscule.split(/[ ’'-]/)[0]!;
  if (/[^o]s$/.test(premier) && !/^(ananas|anchois|mais|maïs|pois|radis)$/.test(premier))
    return `les ${minuscule}`;
  if (/^[aeiouyhàâéèêëîïôöûüœæ]/.test(premier) && !ASPIRES.test(premier)) return `l’${minuscule}`;
  return `${FEMININS.has(premier) ? "la" : "le"} ${minuscule}`;
}
