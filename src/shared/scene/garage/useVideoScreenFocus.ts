import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera, type Object3D } from "three";
import type { CameraShot } from "entities/model/types";
import { focusCamera, subscribeCameraFocus } from "shared/scene/camera/cameraFocus";
import { readCameraShot } from "shared/scene/camera/readCameraShot";
import { sceneControls } from "shared/scene/camera/sceneControls";
import { getScreenView, type ScreenSize } from "./screenView";

type VideoScreenFocus = {
  active: boolean;
  focus: () => void;
  release: () => void;
};

type FocusSession = {
  returnShot: CameraShot;
};

function prefersMotion(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useVideoScreenFocus(
  rootRef: RefObject<Object3D | null>,
  size: ScreenSize,
  surfaceZ: number,
  interactive: boolean,
): VideoScreenFocus {
  const get = useThree((state) => state.get);
  const [active, setActive] = useState(false);
  const session = useRef<FocusSession | null>(null);
  const issuing = useRef(false);

  const clearFocus = useCallback((): void => {
    if (!session.current) {
      return;
    }
    session.current = null;
    setActive(false);
  }, []);

  const release = useCallback((): void => {
    const activeSession = session.current;
    if (!activeSession) {
      return;
    }
    focusCamera(activeSession.returnShot, null, { animate: prefersMotion() });
  }, []);

  useEffect(() => subscribeCameraFocus(() => {
    if (!issuing.current) {
      clearFocus();
    }
  }), [clearFocus]);

  const focus = useCallback((): void => {
    const controls = sceneControls.current;
    const root = rootRef.current;
    const { camera } = get();
    if (!interactive || session.current || !controls || !root || !(camera instanceof PerspectiveCamera)) {
      return;
    }

    session.current = { returnShot: readCameraShot(controls) };
    setActive(true);

    const view = getScreenView(root, size, camera, controls.azimuthAngle, surfaceZ);
    issuing.current = true;
    try {
      focusCamera(view.shot, view.lock, { animate: prefersMotion() });
    } finally {
      issuing.current = false;
    }
  }, [get, interactive, rootRef, size, surfaceZ]);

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

  return { active, focus, release };
}
