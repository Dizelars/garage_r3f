import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { MathUtils } from "three";
import { ConcreteFloorPreview } from "./ConcreteFloorPreview";
import { FloorDebug } from "./FloorDebug";
import { concreteFloorSettings } from "./concreteFloorPreset";
import { prepareFloor } from "./floorMaterial";
// import { CoddLogos } from "./CoddLogo";
// import { GarageDebug } from "./GarageDebug";
// import { LightPointer } from "../lights/LightPointer";
// import { NeonPivot } from "../lights/NeonPivot";
import { createCeilingTune, lightFadeSeconds, roomPosition } from "./garageTune";
import { applyNeonRig, attachNeonLights } from "../lights/neonLights";
import { applyCeilingLampFace } from "shared/scene/lights/ceilingLampFace";
import { patchEnvProjection } from "../environment/envProjection";
import { applySpotRig, attachSpotLights } from "../lights/spotLights";

const garageUrl = "models/garage/gltf_new_texture/Garage_logo_glow_restored_floor.gltf";
const draco = "/draco/";
// Only the environment lights the room; these rigs are kept for debugging.
const directLightLevel = 0;

export function GarageRoom({ lightsOn, floorContent }: { lightsOn: boolean; floorContent?: ReactNode }) {
  const scene = useThree((state) => state.scene);
  const gltf = useGLTF(garageUrl, draco);
  const ceiling = useMemo(() => createCeilingTune(), []);
  const built = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.position.set(roomPosition[0], roomPosition[1], roomPosition[2]);
    const { spots, lampFace } = attachSpotLights(root);
    const neons = attachNeonLights(root);
    const floor = prepareFloor(root);
    return { root, spots, lampFace, neons, floor };
  }, [gltf.scene]);

  const master = useRef(lightsOn ? 1 : 0);

  useLayoutEffect(() => {
    patchEnvProjection(built.root);
    return () => {
      built.floor.dispose();
      built.lampFace.dispose();
    };
  }, [built]);

  useLayoutEffect(() => {
    const helpers = built.spots.flatMap((spot) => (spot.helper ? [spot.helper] : []));
    helpers.forEach((helper) => {
      scene.add(helper);
    });
    return () => {
      helpers.forEach((helper) => {
        helper.removeFromParent();
        helper.dispose();
      });
      built.spots.forEach((spot) => {
        const material = spot.grab?.material;
        if (material && !Array.isArray(material)) {
          material.dispose();
        }
      });
    };
  }, [built.spots, scene]);

  useFrame((_, delta) => {
    const destination = lightsOn ? 1 : 0;
    const step = delta / lightFadeSeconds;
    master.current += MathUtils.clamp(destination - master.current, -step, step);
    applyCeilingLampFace(built.lampFace, ceiling.followSwitch ? master.current : 1, ceiling.led);

    built.spots.forEach((spot) => {
      applySpotRig(spot, directLightLevel);
    });
    built.neons.forEach((neon) => {
      applyNeonRig(neon, directLightLevel);
    });
  });

  return (
    <>
      <primitive object={built.root}>
        {/* <CoddLogos /> */}
        {/* {import.meta.env.DEV ? built.neons.map((neon) => (
          <NeonPivot key={neon.id} rig={neon} />
        )) : null} */}
      </primitive>
      {floorContent && built.floor.surfaceY !== null ? (
        <group position-y={built.floor.surfaceY}>{floorContent}</group>
      ) : null}
      {built.floor.materials.length > 0 ? (
        import.meta.env.DEV ? (
          <FloorDebug materials={built.floor.materials} />
        ) : (
          <ConcreteFloorPreview materials={built.floor.materials} settings={concreteFloorSettings} />
        )
      ) : null}
      {/* {import.meta.env.DEV ? (
        <>
      <LightPointer />
          <GarageDebug
            root={built.root}
            neons={built.neons}
            spots={built.spots}
            ceiling={ceiling}
          />
        </>
      ) : null} */}
    </>
  );
}

useGLTF.preload(garageUrl, draco);
