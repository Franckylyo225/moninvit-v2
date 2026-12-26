import { createContext, useContext } from "react";
import type { CreationCatalog } from "@/lib/creation.functions";

export const CreationCatalogCtx = createContext<CreationCatalog>({
  mode: "off",
  prices: {},
  themes: [],
});

/** Prix et thèmes publiés, chargés une fois pour tout le parcours. */
export const useCreationCatalog = () => useContext(CreationCatalogCtx);
