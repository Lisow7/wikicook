/**
 * La casserole d'un souci, vue de dessus (« Sauver mon plat ») : muette pour les lecteurs d'écran,
 * le nom du souci est toujours écrit à côté. Dessins faits par `npm run dessins`.
 */
export function Casserole({ id, premier }: { id: string; premier?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- un dessin SVG, sans service d'images.
    <img
      src={`/dessins/soucis/${id}.svg`}
      alt=""
      width={120}
      height={120}
      loading={premier ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
