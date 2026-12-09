import { useEffect, useRef, type RefObject } from "react";
import { isWebGPUSupported } from "shaders/react";

// Без WebGPU (или если GPU завис) сцена не должна вечно ждать фон.
const fallbackMs = 1500;

/**
 * Вызывает `onReady`, когда canvas Shaders внутри `containerRef` поднялся. Пресеты под управлением
 * CLI не пробрасывают `onReady`, поэтому готовность определяем по тому, что рендерер задал размер
 * буфера canvas (он делает это сразу после получения GPU-устройства), плюс два кадра на первую отрисовку.
 */
export function useShaderCanvasReady(
  containerRef: RefObject<HTMLElement>,
  onReady: () => void,
): void {
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const container = containerRef.current;
    let done = false;
    let frame = 0;
    let timer = 0;
    let observer: MutationObserver | null = null;

    const finish = () => {
      if (done) {
        return;
      }
      done = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      onReadyRef.current();
    };

    if (!container || !isWebGPUSupported()) {
      finish();
      return;
    }

    const finishAfterFirstDraw = () => {
      observer?.disconnect();
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(finish);
      });
    };

    observer = new MutationObserver(finishAfterFirstDraw);
    observer.observe(container, { subtree: true, attributes: true, attributeFilter: ["width", "height"] });
    timer = window.setTimeout(finish, fallbackMs);

    return () => {
      done = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [containerRef]);
}
