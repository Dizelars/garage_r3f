import { useEffect, useMemo } from "react";
import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";
import { useFrameCanvas } from "./frameCanvasContext";
import { applyCoverFit } from "./utils/textureFit";

export function FrameTexture({
  url,
  fit = "cover",
  roughness = 0.85,
}: {
  url: string;
  fit?: "cover" | "stretch";
  roughness?: number;
}) {
  const { width, height } = useFrameCanvas();
  const source = useTexture(url);

  // Cloned so repeat/offset don't leak into other users of the cached texture.
  const texture = useMemo(() => {
    const fitted = source.clone();
    fitted.colorSpace = SRGBColorSpace;
    if (fit === "cover") {
      applyCoverFit(fitted, width / height);
    }
    fitted.needsUpdate = true;
    return fitted;
  }, [source, fit, width, height]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial map={texture} roughness={roughness} metalness={0} />
    </mesh>
  );
}
