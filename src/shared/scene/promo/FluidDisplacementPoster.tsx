import { useMemo } from "react";
import DisplacementMap from "shaders/core/DisplacementMap";
import ImageTexture from "shaders/core/ImageTexture";
import InkFlow from "shaders/core/InkFlow";
import type { ShaderLayer } from "shared/shaders/scriptedShader";
import { FrameShaderTexture } from "./FrameShaderTexture";
import { FrameTexture } from "./FrameTexture";

type InkColors = [string, string, string];

const inkLayerId = "poster-ink";
// The ink layer is hidden: its red/green channels only set which way the image is pushed.
const defaultInkColors: InkColors = ["#ff0000", "#0bff00", "#2900ff"];

// InkFlow fades ink as exp(-decay * t) and clamps decay to 0.05.
const inkMinDecay = 0.05;
// Faded to 1/256 the leftover push is well under a texel, so the poster reads as untouched.
const inkFadeRatio = 256;

function getInkFadeMs(decay: number): number {
  return (Math.log(inkFadeRatio) / Math.max(decay, inkMinDecay)) * 1000;
}

/**
 * Poster image pushed around by fluid ink under the cursor. Shows the static image until
 * WebGPU is up, or for good without it. Changing a prop rebuilds the shader.
 */
export function FluidDisplacementPoster({
  url,
  amount = 0.15,
  inkColors = defaultInkColors,
  radius = 0.3,
  force = 1,
  curl = 0,
  decay = 2,
  momentum = 0.6,
}: {
  url: string;
  /** Displacement strength, 0–1. */
  amount?: number;
  inkColors?: InkColors;
  /** Ink splat size under the cursor, 0.1–5. */
  radius?: number;
  /** How hard cursor motion pushes the fluid, 0–3. */
  force?: number;
  /** Swirl strength, 0–60. */
  curl?: number;
  /** Ink fade speed, 0.05–4; the poster is back to normal ≈ 5.5 / decay seconds after the last move. */
  decay?: number;
  /** How long the fluid keeps flowing after a stroke, 0–1. */
  momentum?: number;
}) {
  const [color1, color2, color3] = inkColors;

  const layers = useMemo<ShaderLayer[]>(() => [
    {
      id: inkLayerId,
      definition: InkFlow,
      visible: false,
      props: { colorMode: "custom", color1, color2, color3, radius, force, curl, decay, momentum },
    },
    {
      id: "poster-image",
      definition: ImageTexture,
      props: { url, objectFit: "cover" },
    },
    {
      id: "poster-displacement",
      definition: DisplacementMap,
      props: { amount, source: inkLayerId },
    },
  ], [url, amount, color1, color2, color3, radius, force, curl, decay, momentum]);

  return (
    <FrameShaderTexture
      layers={layers}
      settleMs={getInkFadeMs(decay)}
      fallback={<FrameTexture url={url} />}
    />
  );
}
