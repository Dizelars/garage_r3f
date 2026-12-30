import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
// import { editable as e } from "@theatre/r3f";
import {
  LoopOnce,
  LoopRepeat,
  Mesh,
  MeshStandardMaterial,
  type AnimationAction,
  type AnimationClip,
  type Group,
  type Object3D,
} from "three";
import type { SceneConfig } from "entities/model/types";
import { InterestPoints } from "../points/InterestPoints";
// import { VehicleDebug } from "./VehicleDebug";
import { PointPlacer } from "../points/PointPlacer";
import { visibleInterestPoints, type PlacedPoint, type PointHover, type Vec3 } from "../points/pointDraft";
import { patchEnvProjection } from "../environment/envProjection";
import { VehicleHeadlights } from "./VehicleHeadlights";
import { VehicleLampEmissive } from "./VehicleLampEmissive";

/** Один клип 6s: open 0→2, display-loop 2→4, close 4→6. Без смены action — иначе шарнир сбрасывается. */
const OPEN_END = 2;
const DISPLAY_START = 2;
const DISPLAY_END = 4;
const CLOSE_START = 4;
const CLOSE_END = 6;

const LID_CLIP_NAME = "Open, display, close";
const BEACONS_CLIP_NAME = "Amber beacons | double flash";

type LidPhase = "idle" | "opening" | "display" | "closing";

type VehicleModelProps = {
  config: SceneConfig;
  animationOpen: boolean;
  beaconsOn: boolean;
  showInterestPoints: boolean;
  placing: boolean;
  drafts: PlacedPoint[];
  editingKey: string | null;
  onPlace: (point: PlacedPoint) => void;
  onRetarget: (key: string, position: Vec3) => void;
  onHover: (hover: PointHover | null) => void;
};

function findClip(clips: AnimationClip[], name: string): AnimationClip | null {
  return clips.find((clip) => clip.name === name) ?? null;
}

function bindPausedAction(action: AnimationAction, time: number) {
  action.reset();
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.time = time;
  action.paused = true;
  action.enabled = true;
  action.play();
}

function LidClipPlayer({
  action,
  open,
}: {
  action: AnimationAction | null;
  open: boolean;
}) {
  const phase = useRef<LidPhase>("idle");
  const primed = useRef(false);

  useEffect(() => {
    if (!action) {
      return;
    }

    if (!primed.current) {
      primed.current = true;
      phase.current = "idle";
      bindPausedAction(action, 0);
      return;
    }

    if (open) {
      phase.current = "opening";
      action.paused = true;
      action.enabled = true;
      action.time = Math.min(action.time, OPEN_END);
      if (action.time <= 0.001) {
        action.time = 0;
      }
      action.play();
      return;
    }

    phase.current = "closing";
    action.paused = true;
    action.enabled = true;
    // Если ещё открываемся — сразу с начала закрытия (крышка уже/почти открыта на CLOSE_START).
    action.time = action.time < CLOSE_START ? CLOSE_START : action.time;
    action.play();
  }, [action, open]);

  // Раньше mixer.update из useAnimations — иначе поза на кадр отстаёт.
  useFrame((_, delta) => {
    if (!action || phase.current === "idle") {
      return;
    }

    if (phase.current === "opening") {
      action.time = Math.min(action.time + delta, OPEN_END);
      if (action.time >= OPEN_END) {
        phase.current = "display";
        action.time = DISPLAY_START;
      }
      return;
    }

    if (phase.current === "display") {
      let next = action.time + delta;
      if (next >= DISPLAY_END) {
        next = DISPLAY_START + (next - DISPLAY_END);
      }
      action.time = next;
      return;
    }

    if (phase.current === "closing") {
      action.time = Math.min(action.time + delta, CLOSE_END);
      if (action.time >= CLOSE_END) {
        phase.current = "idle";
        action.time = 0;
      }
    }
  }, -1);

  return null;
}

function BeaconsClipPlayer({
  action,
  playing,
}: {
  action: AnimationAction | null;
  playing: boolean;
}) {
  useEffect(() => {
    if (!action) {
      return;
    }

    if (!playing) {
      action.stop();
      return;
    }

    action.reset();
    action.setLoop(LoopRepeat, Infinity);
    action.clampWhenFinished = false;
    action.enabled = true;
    action.paused = false;
    action.play();
  }, [action, playing]);

  return null;
}

function VehicleAnimations({
  clips,
  root,
  lidOpen,
  beaconsOn,
  lidEnabled,
  beaconsEnabled,
}: {
  clips: AnimationClip[];
  root: Object3D;
  lidOpen: boolean;
  beaconsOn: boolean;
  lidEnabled: boolean;
  beaconsEnabled: boolean;
}) {
  const usedClips = useMemo(() => {
    const list: AnimationClip[] = [];
    if (lidEnabled) {
      const lid = findClip(clips, LID_CLIP_NAME);
      if (lid) {
        list.push(lid);
      }
    }
    if (beaconsEnabled) {
      const beacons = findClip(clips, BEACONS_CLIP_NAME);
      if (beacons) {
        list.push(beacons);
      }
    }
    return list;
  }, [beaconsEnabled, clips, lidEnabled]);

  const { actions } = useAnimations(usedClips, root);

  return (
    <>
      {lidEnabled ? (
        <LidClipPlayer action={actions[LID_CLIP_NAME] ?? null} open={lidOpen} />
      ) : null}
      {beaconsEnabled ? (
        <BeaconsClipPlayer action={actions[BEACONS_CLIP_NAME] ?? null} playing={beaconsOn} />
      ) : null}
    </>
  );
}

export function VehicleModel({
  config,
  animationOpen,
  beaconsOn,
  showInterestPoints,
  placing,
  drafts,
  editingKey,
  onPlace,
  onRetarget,
  onHover,
}: VehicleModelProps) {
  const gltf = useGLTF(config.modelUrl, config.draco);
  const model = useMemo(() => {
    const object = gltf.scene.clone(true);

    object.traverse((child) => {
      if (!(child instanceof Mesh)) {
        return;
      }

      child.castShadow = false;
      child.receiveShadow = false;

      if (config.metalness === undefined || child.name !== "Metal") {
        return;
      }

      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        if (material instanceof MeshStandardMaterial) {
          material.metalness = config.metalness ?? material.metalness;
          material.needsUpdate = true;
        }
      });
    });

    return object;
  }, [config, gltf.scene]);

  useLayoutEffect(() => {
    patchEnvProjection(model);
  }, [model]);

  const vehicleRef = useRef<Group>(null);

  const points = showInterestPoints
    ? visibleInterestPoints(config.interestPoints, drafts, placing ? editingKey : null)
    : undefined;

  return (
    <>
      {config.animated || config.beacons ? (
        <VehicleAnimations
          clips={gltf.animations}
          root={model}
          lidOpen={animationOpen}
          beaconsOn={beaconsOn}
          lidEnabled={Boolean(config.animated)}
          beaconsEnabled={Boolean(config.beacons)}
        />
      ) : null}
      <group
        ref={vehicleRef}
        position={config.modelPosition}
        rotation-y={config.modelRotationY}
        scale={config.modelScale}
      >
        <PointPlacer
          object={model}
          active={placing}
          points={drafts}
          editingKey={editingKey}
          onPlace={onPlace}
          onRetarget={onRetarget}
          onHover={onHover}
        >
          {points && points.length > 0 ? <InterestPoints points={points} occluder={model} /> : null}
        </PointPlacer>
        {config.headlights ? (
          <VehicleHeadlights headlights={config.headlights} />
        ) : null}
        {config.headlights?.lampMaterials ? (
          <VehicleLampEmissive
            model={model}
            materialNames={config.headlights.lampMaterials}
          />
        ) : null}
      </group>
      {/* {import.meta.env.DEV ? <VehicleDebug getObject={() => vehicleRef.current} /> : null} */}
    </>
  );
}
