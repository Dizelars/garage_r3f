import { useRef } from "react";
import Undertones7 from "components/shaders/Undertones7";
import { useIdleShaderMotion } from "../useIdleShaderMotion";
import { useShaderCanvasReady } from "../useShaderCanvasReady";

export function LoaderBackdrop({ onReady, active }: { onReady: () => void; active: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasReady = useShaderCanvasReady(containerRef, onReady);
  useIdleShaderMotion(containerRef, { canvasReady, active });

  return (
    <div ref={containerRef} className="model-loader__backdrop" aria-hidden="true">
      <Undertones7 />
    </div>
  );
}
