import { useMemo } from "react";
import DisplacementMap from "shaders/core/DisplacementMap";
import ImageTexture from "shaders/core/ImageTexture";
import InkFlow from "shaders/core/InkFlow";
import type { ShaderLayer } from "shared/shaders/scriptedShader";
import { FrameShaderTexture } from "./FrameShaderTexture";
import { FrameTexture } from "./FrameTexture";

type InkColors = [string, string, string];

const inkLayerId = "poster-ink";
// Слой чернил скрыт: его красный и зелёный каналы лишь задают, куда смещается картинка.
const defaultInkColors: InkColors = ["#ff0000", "#0bff00", "#2900ff"];

// InkFlow гасит чернила как exp(-decay * t) и не даёт decay опуститься ниже 0.05.
const inkMinDecay = 0.05;
// При затухании до 1/256 остаточное смещение намного меньше текселя, и постер выглядит нетронутым.
const inkFadeRatio = 256;

function getInkFadeMs(decay: number): number {
  return (Math.log(inkFadeRatio) / Math.max(decay, inkMinDecay)) * 1000;
}

/**
 * Картинка постера, которую расталкивают жидкие чернила под курсором. Пока WebGPU не поднялся
 * (или если его нет вовсе), показывает статичную картинку. Смена любого пропса пересоздаёт шейдер.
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
  /** Сила смещения, 0–1. */
  amount?: number;
  inkColors?: InkColors;
  /** Размер пятна чернил под курсором, 0.1–5. */
  radius?: number;
  /** Насколько сильно движение курсора толкает жидкость, 0–3. */
  force?: number;
  /** Сила завихрений, 0–60. */
  curl?: number;
  /** Скорость таяния чернил, 0.05–4; постер приходит в исходный вид через ≈ 5.5 / decay секунд после последнего движения. */
  decay?: number;
  /** Как долго жидкость продолжает течь после движения, 0–1. */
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
