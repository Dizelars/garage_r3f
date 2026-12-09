import { useCallback, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, SRGBColorSpace } from "three";
import { createScriptedShader, type ScriptedShader, type ShaderLayer } from "./scriptedShader";

const defaultSettleMs = 3000;
// Остановленный рендерер пропускает поздно загрузившиеся медиа (картинки приходят асинхронно), поэтому его изредка перерисовываем.
const idleRenderIntervalMs = 1000;

type ShaderTextureState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "ready"; shader: ScriptedShader; texture: CanvasTexture };

export type ShaderTexture = {
  status: ShaderTextureState["status"];
  texture: CanvasTexture | null;
  movePointer: (u: number, v: number) => void;
  leavePointer: () => void;
};

function createShaderCanvasTexture(canvas: HTMLCanvasElement): CanvasTexture {
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/**
 * Запускает композицию Shaders как текстуру three.js. Шейдер спит (без анимации, с редкой
 * перезаливкой текстуры), пока его не разбудит курсор. `layers` должен быть мемоизирован.
 */
export function useShaderTexture({
  width,
  height,
  layers,
  settleMs = defaultSettleMs,
}: {
  width: number;
  height: number;
  layers: ShaderLayer[];
  /** Сколько шейдер анимируется после последнего движения курсора; должно покрывать любое затухание. */
  settleMs?: number;
}): ShaderTexture {
  const [state, setState] = useState<ShaderTextureState>({ status: "loading" });
  const settle = useRef(settleMs);
  settle.current = settleMs;
  const awakeUntil = useRef(0);
  const running = useRef(false);
  const lastIdleRender = useRef(0);
  const idleRenderPending = useRef(false);

  useEffect(() => {
    let cancelled = false;
    let created: { shader: ScriptedShader; texture: CanvasTexture } | null = null;

    createScriptedShader({ width, height, layers })
      .then((shader) => {
        if (!shader) {
          if (!cancelled) {
            setState({ status: "unavailable" });
          }
          return;
        }
        if (cancelled) {
          shader.destroy();
          return;
        }
        created = { shader, texture: createShaderCanvasTexture(shader.canvas) };
        // Рендерер запускает цикл при инициализации; следующий кадр усыпляет его до появления курсора.
        running.current = true;
        awakeUntil.current = 0;
        setState({ status: "ready", ...created });
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: "unavailable" });
        }
      });

    return () => {
      cancelled = true;
      if (created) {
        created.shader.destroy();
        created.texture.dispose();
      }
      setState({ status: "loading" });
    };
  }, [width, height, layers]);

  useFrame(() => {
    if (state.status !== "ready") {
      return;
    }
    const { shader, texture } = state;
    const now = performance.now();
    const awake = now < awakeUntil.current;
    if (awake !== running.current) {
      running.current = awake;
      if (awake) {
        shader.start();
      } else {
        shader.stop();
      }
    }
    if (awake) {
      texture.needsUpdate = true;
      return;
    }
    if (idleRenderPending.current || now - lastIdleRender.current < idleRenderIntervalMs) {
      return;
    }
    idleRenderPending.current = true;
    lastIdleRender.current = now;
    shader.renderOnce()
      .then(() => {
        texture.needsUpdate = true;
      })
      .finally(() => {
        idleRenderPending.current = false;
      });
  });

  const shader = state.status === "ready" ? state.shader : null;

  const movePointer = useCallback((u: number, v: number) => {
    if (!shader) {
      return;
    }
    // В uv Shaders ось y направлена вниз, в uv three.js — вверх.
    shader.input.move(u, 1 - v);
    awakeUntil.current = performance.now() + settle.current;
  }, [shader]);

  const leavePointer = useCallback(() => {
    shader?.input.leave();
  }, [shader]);

  return {
    status: state.status,
    texture: state.status === "ready" ? state.texture : null,
    movePointer,
    leavePointer,
  };
}
