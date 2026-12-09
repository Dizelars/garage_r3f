import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useThree, type Size } from "@react-three/fiber";
import { PerspectiveCamera, type Object3D } from "three";
import type { CameraShot } from "entities/model/types";
import { focusCamera, subscribeCameraFocus } from "shared/scene/camera/cameraFocus";
import { sceneControls } from "shared/scene/camera/sceneControls";
import type { FrameSize } from "./promoFrameConfig";
import { getPosterView, readCameraShot } from "./utils/posterView";

type PosterFocus = {
  focused: boolean;
  focus: () => void;
  release: () => void;
};

type FocusSession = {
  returnShot: CameraShot;
  viewport: Size;
  arrived: boolean;
};

function prefersMotion(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function usePosterFocus(
  rootRef: RefObject<Object3D>,
  size: FrameSize,
  interactive: boolean,
  onFocusChange: (close: (() => void) | null) => void,
): PosterFocus {
  const get = useThree((state) => state.get);
  const viewport = useThree((state) => state.size);
  const [focused, setFocused] = useState(false);
  const session = useRef<FocusSession | null>(null);
  const issuing = useRef(false);

  const clearFocus = useCallback((): FocusSession | null => {
    const active = session.current;
    session.current = null;
    if (active?.arrived) {
      setFocused(false);
      onFocusChange(null);
    }
    return active;
  }, [onFocusChange]);

  const release = useCallback((): void => {
    const active = session.current;
    if (active) {
      focusCamera(active.returnShot, null, { animate: prefersMotion() });
    }
  }, []);

  // Внешний переход отменяет фокус без возвратного перелёта.
  useEffect(() => subscribeCameraFocus(() => {
    if (!issuing.current) {
      clearFocus();
    }
  }), [clearFocus]);

  const moveToPoster = useCallback((active: FocusSession, animate: boolean, onRest?: () => void): boolean => {
    const root = rootRef.current;
    const controls = sceneControls.current;
    const { camera, size: currentViewport } = get();
    if (!root || !controls || !(camera instanceof PerspectiveCamera)
      || currentViewport.width <= 0 || currentViewport.height <= 0) {
      return false;
    }
    active.viewport = currentViewport;
    const view = getPosterView(root, size, camera, currentViewport, controls.azimuthAngle);
    issuing.current = true;
    try {
      focusCamera(view.shot, view.lock, { animate, onRest });
    } finally {
      issuing.current = false;
    }
    return true;
  }, [get, rootRef, size]);

  const focus = useCallback((): void => {
    const controls = sceneControls.current;
    if (!interactive || session.current || !controls) {
      return;
    }
    const active: FocusSession = { returnShot: readCameraShot(controls), viewport: get().size, arrived: false };
    session.current = active;
    const started = moveToPoster(active, prefersMotion(), () => {
      if (session.current !== active) {
        return;
      }
      active.arrived = true;
      setFocused(true);
      onFocusChange(release);
    });
    if (!started) {
      session.current = null;
    }
  }, [get, interactive, moveToPoster, onFocusChange, release]);

  useEffect(() => {
    const active = session.current;
    if (active?.arrived && (active.viewport.width !== viewport.width || active.viewport.height !== viewport.height)) {
      moveToPoster(active, false);
    }
  }, [focused, moveToPoster, viewport]);

  useEffect(() => {
    if (!interactive) {
      release();
    }
  }, [interactive, release]);

  useEffect(() => {
    if (!interactive) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && session.current) {
        release();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [interactive, release]);

  return { focused, focus, release };
}
