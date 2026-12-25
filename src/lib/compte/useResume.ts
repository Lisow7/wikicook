"use client";

import { useCallback, useEffect, useState } from "react";
import { lireResume, type EtatResume } from "./resume";

export function useResume(): { etat: EtatResume; relire: () => void } {
  const [etat, setEtat] = useState<EtatResume>({ etape: "lecture" });
  const relire = useCallback(() => void lireResume().then(setEtat), []);
  useEffect(relire, [relire]);
  return { etat, relire };
}
