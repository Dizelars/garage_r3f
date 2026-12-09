import { createContext, useContext } from "react";

/** Стоит ли камера у постера. Вне <PromoFrame> постер считается в фокусе. */
export const PosterFocusContext = createContext(true);

export function usePosterFocused(): boolean {
  return useContext(PosterFocusContext);
}
