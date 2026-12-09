import { useEffect, useRef, type RefObject } from "react";

const firstSweepDelayMs = 800;
const idleResumeDelayMs = 6000;
const sweepDurationMs = 1050;
const pauseMinMs = 2400;
const pauseRangeMs = 1700;

type ShaderActivity = {
  lastInputAt?: number;
};

function createSweep() {
  const angle = Math.random() * Math.PI * 2;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const direction = Math.random() < 0.5 ? -1 : 1;
  const length = 0.5 + Math.random() * 0.18;

  // Касательный проход вокруг свободной области над заголовком.
  return (progress: number) => {
    const eased = progress * progress * (3 - 2 * progress);
    const offset = (eased - 0.5) * length * direction;

    return {
      x: 0.5 + 0.18 * cos - offset * sin,
      y: 0.36 + 0.1 * sin + 0.65 * offset * cos,
    };
  };
}

function observeIdleShaderMotion(
  container: HTMLElement,
  canvasReady: boolean,
  activity: ShaderActivity,
): () => void {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  let timer: number | undefined;
  let frame: number | undefined;

  const stopFrame = () => {
    if (frame !== undefined) {
      window.cancelAnimationFrame(frame);
      frame = undefined;
    }
  };

  const stopMotion = () => {
    stopFrame();
    window.clearTimeout(timer);
    timer = undefined;
  };

  const dispose = () => {
    listeners.abort();
    stopMotion();
  };

  const canAnimate = () => canvasReady && !listeners.signal.aborted && !document.hidden && !reducedMotion.matches;

  const getRemainingIdleMs = () => {
    if (activity.lastInputAt === undefined) {
      return 0;
    }

    return Math.max(0, Math.ceil(activity.lastInputAt + idleResumeDelayMs - performance.now()));
  };

  const runSweep = () => {
    timer = undefined;
    if (!canAnimate()) {
      return;
    }

    // Частый pointermove обновляет только время ввода, не пересоздавая таймер на каждом событии.
    const remainingIdleMs = getRemainingIdleMs();
    if (remainingIdleMs > 0) {
      timer = window.setTimeout(runSweep, remainingIdleMs);
      return;
    }

    const bounds = container.getBoundingClientRect();
    const sample = createSweep();
    let start: number | undefined;

    const tick = (now: number) => {
      frame = undefined;
      if (!canAnimate()) {
        return;
      }

      start ??= now;
      const progress = Math.min(1, (now - start) / sweepDurationMs);
      const { x, y } = sample(progress);

      // ChromaFlow в React слушает mousemove на window; pointermove остаётся настоящим вводом.
      window.dispatchEvent(new MouseEvent("mousemove", {
        clientX: bounds.left + x * bounds.width,
        clientY: bounds.top + y * bounds.height,
      }));

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      } else {
        timer = window.setTimeout(runSweep, pauseMinMs + Math.random() * pauseRangeMs);
      }
    };

    frame = window.requestAnimationFrame(tick);
  };

  const handleInteraction = () => {
    activity.lastInputAt = performance.now();
    stopFrame();
    if (timer === undefined && canAnimate()) {
      timer = window.setTimeout(runSweep, idleResumeDelayMs);
    }
  };

  const syncMotion = () => {
    stopMotion();
    if (canAnimate()) {
      const delay = activity.lastInputAt === undefined ? firstSweepDelayMs : getRemainingIdleMs();
      timer = window.setTimeout(runSweep, delay);
    }
  };

  window.addEventListener("pointermove", handleInteraction, options);
  window.addEventListener("pointerdown", handleInteraction, options);
  window.addEventListener("keydown", handleInteraction, options);
  document.addEventListener("visibilitychange", syncMotion, options);
  reducedMotion.addEventListener("change", syncMotion, options);
  syncMotion();

  return dispose;
}

export function useIdleShaderMotion(
  containerRef: RefObject<HTMLElement>,
  { canvasReady, active }: { canvasReady: boolean; active: boolean },
): void {
  const activity = useRef<ShaderActivity>({});

  useEffect(() => {
    const container = containerRef.current;
    if (!active || !container) {
      return;
    }

    return observeIdleShaderMotion(container, canvasReady, activity.current);
  }, [containerRef, canvasReady, active]);
}
