import { createContext, useContext } from "react";
import type { FrameSize } from "./promoFrameConfig";

export const FrameCanvasContext = createContext<FrameSize | null>(null);

export function useFrameCanvas(): FrameSize {
  const size = useContext(FrameCanvasContext);
  if (!size) {
    throw new Error("useFrameCanvas must be used inside <PictureFrame>");
  }
  return size;
}
