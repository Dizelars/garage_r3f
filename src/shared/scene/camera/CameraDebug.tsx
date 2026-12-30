import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { button, levaStore, monitor, useControls } from "leva";
import type { CameraControls } from "@react-three/drei";
import { MathUtils, Vector3 } from "three";
import {
  defaultEnablePan,
  defaultMaxPolarAngle,
  defaultMinPolarAngle,
  getCameraSettings,
} from "./camera";
import { applyCameraPan } from "./sceneControls";
import { copyJson, formatVec, round, roundVec } from "../debug/copyJson";
import { captureCameraPose, setTheatreCameraValues } from "./theatreCamera";

type CameraPose = {
  позиция: [number, number, number];
  цель: [number, number, number];
};

type Vec3 = [number, number, number];

const orbitFolder = "Камера.Обзор";

function readVec(value: unknown): Vec3 | null {
  if (!Array.isArray(value) || value.length < 3) {
    return null;
  }
  const x = Number(value[0]);
  const y = Number(value[1]);
  const z = Number(value[2]);
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
    return null;
  }
  return [x, y, z];
}

function CameraOrbitLimitsDebug() {
  const controls = useThree((state) => state.controls) as CameraControls | null;

  const {
    pan,
    "мин угол °": minPolarDeg,
    "макс угол °": maxPolarDeg,
  } = useControls(orbitFolder, {
    pan: {
      label: "Pan",
      value: defaultEnablePan,
      hint: "ПКМ / 2–3 пальца: сдвиг камеры",
    },
    "мин угол °": {
      value: MathUtils.radToDeg(defaultMinPolarAngle),
      min: 0,
      max: 180,
      step: 0.5,
      hint: "0° = сверху, 90° = горизонт",
    },
    "макс угол °": {
      value: MathUtils.radToDeg(defaultMaxPolarAngle),
      min: 0,
      max: 180,
      step: 0.5,
      hint: "90° = горизонт, 180° = снизу",
    },
    "копировать обзор": button((get) => {
      const minDeg = Number(get(`${orbitFolder}.мин угол °`));
      const maxDeg = Number(get(`${orbitFolder}.макс угол °`));
      copyJson("камера.обзор", {
        enablePan: Boolean(get(`${orbitFolder}.pan`)),
        minPolarAngle: round(MathUtils.degToRad(minDeg)),
        maxPolarAngle: round(MathUtils.degToRad(maxDeg)),
        minPolarDeg: round(minDeg),
        maxPolarDeg: round(maxDeg),
      });
    }),
  }, { collapsed: true });

  useEffect(() => {
    if (!controls) {
      return;
    }
    const minPolar = MathUtils.degToRad(minPolarDeg);
    const maxPolar = MathUtils.degToRad(maxPolarDeg);
    controls.minPolarAngle = Math.min(minPolar, maxPolar);
    controls.maxPolarAngle = Math.max(minPolar, maxPolar);
    applyCameraPan(controls, pan);
  }, [controls, maxPolarDeg, minPolarDeg, pan]);

  return null;
}

export function CameraDebug() {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as CameraControls | null;
  const cameraRef = useRef(camera);
  const controlsRef = useRef<CameraControls | null>(null);
  const target = useRef(new Vector3());
  const applyLive = useRef<() => void>(() => {});
  cameraRef.current = camera;
  controlsRef.current = controls;

  const initial = getCameraSettings(window.innerWidth);
  const [, setPose] = useControls("Камера", () => ({
    "позиция сейчас": monitor(() => formatVec(cameraRef.current.position), { interval: 100 }),
    "цель сейчас": monitor(() => {
      const orbit = controlsRef.current;
      if (!orbit) {
        return "—";
      }
      return formatVec(orbit.getTarget(target.current, false));
    }, { interval: 100 }),
    позиция: {
      value: initial.position,
      step: 0.01,
    },
    цель: {
      value: [0, 0.75, 0] as [number, number, number],
      step: 0.01,
    },
    "взять текущую": button(() => {
      applyLive.current();
    }),
    копировать: button(() => {
      const orbit = controlsRef.current;
      copyJson("камера", {
        position: roundVec(cameraRef.current.position),
        target: orbit ? roundVec(orbit.getTarget(target.current, false)) : null,
      });
    }),
    "theatre: записать позу": button(() => {
      const orbit = controlsRef.current;
      if (!orbit) {
        return;
      }
      const pose = captureCameraPose(orbit);
      setTheatreCameraValues({
        position: pose.position,
        target: pose.target,
      });
      console.log("Theatre camera pose:", pose);
    }),
  }), { collapsed: true }) as unknown as [CameraPose, (next: Partial<CameraPose>) => void];

  applyLive.current = () => {
    const orbit = controlsRef.current;
    setPose({
      позиция: roundVec(cameraRef.current.position),
      цель: orbit ? roundVec(orbit.getTarget(target.current, false)) : [0, 0.75, 0],
    });
  };

  useEffect(() => {
    let last = "";

    const apply = () => {
      const position = readVec(levaStore.get("Камера.позиция"));
      const target = readVec(levaStore.get("Камера.цель"));
      if (!position || !target) {
        return;
      }
      const signature = `${position.join(",")}|${target.join(",")}`;
      if (signature === last) {
        return;
      }
      last = signature;
      const orbit = controlsRef.current;
      if (!orbit) {
        return;
      }
      void orbit.setLookAt(position[0], position[1], position[2], target[0], target[1], target[2], false);
    };

    apply();
    return levaStore.useStore.subscribe(apply);
  }, [camera]);

  return <CameraOrbitLimitsDebug />;
}
