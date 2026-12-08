import { createContext, useContext } from "react";

/** Whether the camera is parked at the poster. Outside <PromoFrame> the poster counts as focused. */
export const PosterFocusContext = createContext(true);

export function usePosterFocused(): boolean {
  return useContext(PosterFocusContext);
}
