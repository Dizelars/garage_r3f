import { useRef } from "react";
import Undertones7 from "components/shaders/Undertones7";
import { useShaderCanvasReady } from "../useShaderCanvasReady";

export function LoaderBackdrop({ onReady }: { onReady: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  useShaderCanvasReady(containerRef, onReady);

  return (
    <div ref={containerRef} className="model-loader__backdrop" aria-hidden="true">
      <Undertones7 />
    </div>
  );
}
