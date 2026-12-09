import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera, type Object3D } from "three";
import type { CameraLock, CameraShot } from "entities/model/types";
import { focusCamera, subscribeCameraFocus } from "shared/scene/camera/cameraFocus";
import { sceneControls } from "shared/scene/camera/sceneControls";
import type { FrameSize } from "./promoFrameConfig";
import { getPosterView, readCameraShot } from "./utils/posterView";

type PosterFocus = {
  focused: boolean;
  focus: () => void;
  release: () => void;
};

export function usePosterFocus(rootRef: RefObject<Object3D>, size: FrameSize): PosterFocus {
  const camera = useThree((state) => state.camera);
  const [focused, setFocused] = useState(false);
  const returnShot = useRef<CameraShot | null>(null);
  const issuing = useRef(false);

  // Любое движение камеры, запущенное извне (точки интереса, release), сбрасывает фокус постера.
  useEffect(() => {
    return subscribeCameraFocus(() => {
      if (issuing.current) {
        return;
      }
      returnShot.current = null;
      setFocused(false);
    });
  }, []);

  const issueFocus = useCallback((shot: CameraShot, lock: CameraLock | null) => {
    issuing.current = true;
    try {
      focusCamera(shot, lock);
    } finally {
      issuing.current = false;
    }
  }, []);

  const focus = useCallback(() => {
    const root = rootRef.current;
    const controls = sceneControls.current;
    if (!root || !controls || !(camera instanceof PerspectiveCamera)) {
      return;
    }
    const view = getPosterView(root, size, camera, controls.azimuthAngle);
    returnShot.current = readCameraShot(controls);
    issueFocus(view.shot, view.lock);
    setFocused(true);
  }, [camera, issueFocus, rootRef, size]);

  const release = useCallback(() => {
    const shot = returnShot.current;
    returnShot.current = null;
    setFocused(false);
    if (shot) {
      issueFocus(shot, null);
    }
  }, [issueFocus]);

  useEffect(() => {
    if (!focused) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        release();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [focused, release]);

  return { focused, focus, release };
}
