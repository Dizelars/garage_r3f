import { useEffect, useRef, useState, type RefObject } from "react";
import { isWebGPUSupported } from "shaders/react";

// Без WebGPU (или если GPU завис) сцена не должна вечно ждать фон.
const fallbackMs = 1500;

/**
 * Вызывает `onReady`, когда canvas Shaders внутри `containerRef` поднялся. Пресеты под управлением
 * CLI не пробрасывают `onReady`, поэтому готовность определяем по тому, что рендерер задал размер
 * буфера canvas (он делает это сразу после получения GPU-устройства), плюс два кадра на первую отрисовку.
 * Возвращаемый флаг, в отличие от `onReady`, не срабатывает по тайм-ауту.
 */
export function useShaderCanvasReady(
  containerRef: RefObject<HTMLElement>,
  onReady: () => void,
): boolean {
  const [canvasReady, setCanvasReady] = useState(false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    let sceneNotified = false;
    let frame = 0;
    let timer = 0;

    const notifyScene = () => {
      if (sceneNotified) {
        return;
      }
      sceneNotified = true;
      window.clearTimeout(timer);
      onReadyRef.current();
    };

    if (!container || !isWebGPUSupported()) {
      notifyScene();
      return;
    }

    const finishAfterFirstDraw = (mutations: MutationRecord[]) => {
      if (!mutations.some(({ target }) => target instanceof HTMLCanvasElement)) {
        return;
      }

      observer.disconnect();
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          setCanvasReady(true);
          notifyScene();
        });
      });
    };

    const observer = new MutationObserver(finishAfterFirstDraw);
    observer.observe(container, { subtree: true, attributes: true, attributeFilter: ["width", "height"] });
    timer = window.setTimeout(notifyScene, fallbackMs);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [containerRef]);

  return canvasReady;
}
