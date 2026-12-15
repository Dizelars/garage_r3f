import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import {
  CameraControls,
  useGLTF,
  type CameraControls as CameraControlsType,
} from "@react-three/drei";
import { SheetProvider } from "@theatre/r3f";
import { Leva } from "leva";
import { ACESFilmicToneMapping } from "three";
import type { SceneConfig } from "entities/model/types";
import { ProjectInfoPanel } from "shared/ui/projectInfoPanel/ProjectInfoPanel";
import { getCameraSettings } from "./camera/camera";
import { getCameraSheet } from "./camera/theatreCamera";
import { Bloom } from "./environment/Bloom";
// import { ConcreteFloor } from "./environment/ConcreteFloor";
// import { DockReflection } from "./environment/DockReflection";
import { GarageRoom } from "./garage/GarageRoom";
import { ParkingOutline } from "./garage/ParkingOutline";
import { VideoScreen } from "./garage/VideoScreen";
import { VideoScreenDebug } from "./garage/VideoScreenDebug";
import { GarageTools } from "./garage/tools/Tools";
import { envIntensityMax, envIntensityMin, SceneEnvironment } from "./environment/SceneEnvironment";
import { VehicleModel } from "./vehicle/VehicleModel";
// import { PointPlacerPanel } from "./points/PointPlacer";
import { CameraRig } from "./camera/CameraRig";
// import { CameraDebug } from "./camera/CameraDebug";
import { TheatreCameraRig } from "./camera/TheatreCameraRig";
import { LockedControlsUpdate } from "./camera/LockedControlsUpdate";
import { sceneControls } from "./camera/sceneControls";
import { IntroSequence } from "./intro/IntroSequence";
import type { IntroPhase } from "./intro/introPlayback";
import { SceneLoadingReporter } from "./loading/SceneLoadingReporter";
// import { ScenePerfPanel, ScenePerfProbe, SceneTriangleProbe, SceneTriangleWindow } from "./perf/ScenePerf";
import { PromoFrame } from "./promo/PromoFrame";
import { PromoFrameDebug } from "./promo/PromoFrameDebug";
import { FluidDisplacementPoster } from "./promo/FluidDisplacementPoster";
import { promoProjects } from "./promo/promoProjects";
import { getDesktopPosterLeft } from "./promo/utils/posterView";
import {
  fromInterestPoints,
  readPlacedPoints,
  writePlacedPoints,
  type PlacedPoint,
  type PointFieldPatch,
  type PointHover,
  type Vec3,
} from "./points/pointDraft";
// import { editable as e } from "@theatre/r3f";
if (import.meta.env.DEV) {
  import("./camera/theatreStudio");
}

const ScenePromoFrame = import.meta.env.DEV ? PromoFrameDebug : PromoFrame;
const SceneVideoScreen = import.meta.env.DEV ? VideoScreenDebug : VideoScreen;

// Задняя стена, левая зона панелей (красная рамка на референсе). Подгони через Leva в DEV.
const garageVideoScreen = {
  src: "media/video/main_desctop.mp4",
  width: 2.2,
  height: 1.24,
  position: [-2.79, 1.106, -0.454] as [number, number, number],
  rotation: [0, Math.PI / 2, 0] as [number, number, number],
};

type ProjectSelection = {
  projectId: string;
  close: (() => void) | null;
};

type GarageSceneProps = {
  config: SceneConfig;
  interiorOpen: boolean;
  sceneScaled: boolean;
  animationPlaying: boolean;
  lightsOn: boolean;
  introPhase: IntroPhase;
  onIntroEnd: () => void;
};

function ResponsiveDistance({ minDistance }: { minDistance: number }) {
  const controls = useThree(
    (state) => state.controls,
  ) as CameraControlsType | null;
  const width = useThree((state) => state.size.width);

  useEffect(() => {
    if (!controls) {
      return;
    }
    // Ограничения дистанции временно сняты:
    // controls.minDistance = minDistance;
    // controls.maxDistance = getCameraSettings(width).maxDistance;
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
  }, [controls, minDistance, width]);

  return null;
}

export function GarageScene({
  config,
  interiorOpen,
  sceneScaled,
  animationPlaying,
  lightsOn,
  introPhase,
  onIntroEnd,
}: GarageSceneProps) {
  // Запускает загрузку модели раньше, чем поднимутся Canvas и его Suspense-дерево.
  useGLTF.preload(config.modelUrl, config.draco);
  const initialCamera = getCameraSettings(window.innerWidth);
  const introDone = introPhase === "done";
  const [placing, setPlacing] = useState(false);
  const [drafts, setDrafts] = useState<PlacedPoint[]>(() =>
    import.meta.env.DEV ? readPlacedPoints(config.modelUrl) : [],
  );
  const [hover, setHover] = useState<PointHover | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [projectSelection, setProjectSelection] = useState<ProjectSelection | null>(null);
  const selectedPoster = promoProjects.find(({ info }) => info.id === projectSelection?.projectId);
  const loadedUrl = useRef(config.modelUrl);
  const placingActive = import.meta.env.DEV && placing && !interiorOpen;

  const handleProjectFocusChange = useCallback((projectId: string, close: (() => void) | null): void => {
    setProjectSelection((current) => {
      if (close || current?.projectId === projectId) {
        return { projectId, close };
      }
      return current;
    });
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }
    if (loadedUrl.current !== config.modelUrl) {
      loadedUrl.current = config.modelUrl;
      setDrafts(readPlacedPoints(config.modelUrl));
      setPlacing(false);
      setHover(null);
      setEditingKey(null);
      return;
    }
    writePlacedPoints(config.modelUrl, drafts);
  }, [config.modelUrl, drafts]);

  const placePoint = (point: PlacedPoint) => {
    setDrafts((current) => [...current, point]);
  };

  const updatePoint = (key: string, patch: PointFieldPatch) => {
    setDrafts((current) =>
      current.map((point) =>
        point.key === key ? { ...point, ...patch } : point,
      ),
    );
  };

  const retargetPoint = (key: string, position: Vec3) => {
    setDrafts((current) =>
      current.map((point) =>
        point.key === key ? { ...point, position } : point,
      ),
    );
  };

  const removePoint = (key: string) => {
    setDrafts((current) => current.filter((point) => point.key !== key));
  };

  return (
    <>
      <SceneLoadingReporter />
      <Canvas
        id="webgl"
        className={sceneScaled ? "threeJSScene active" : "threeJSScene"}
        dpr={[1, 2]}
        camera={{
          fov: 75,
          near: 0.1,
          far: 100,
          position: initialCamera.position,
        }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: ACESFilmicToneMapping,
          preserveDrawingBuffer: true,
        }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
        onCreated={({ gl, scene }) => {
          gl.toneMappingExposure = config.toneMappingExposure;
          gl.shadowMap.enabled = false;
          scene.environmentIntensity = Math.min(
            envIntensityMax,
            Math.max(envIntensityMin, config.environmentIntensity),
          );
        }}
      >
        <SheetProvider sheet={getCameraSheet()}>
          <CameraControls
            ref={(controls) => {
              sceneControls.current = controls;
            }}
            makeDefault
            smoothTime={0.5}
          />
          <LockedControlsUpdate />
          <ResponsiveDistance minDistance={config.minDistance ?? 0} />
          <CameraRig interactive={introDone && !interiorOpen} />
          {/* {import.meta.env.DEV ? <CameraDebug /> : null} */}
          <TheatreCameraRig />
          <IntroSequence
            playing={introPhase === "playing"}
            onEnd={onIntroEnd}
          />
          {/* {config.floor ? <ConcreteFloor floor={config.floor} /> : null}
        {config.reflection ? <DockReflection reflection={config.reflection} /> : null} */}
          <SceneEnvironment config={config} lightsOn={lightsOn} />
          <Suspense fallback={null}>
            <GarageRoom
              lightsOn={lightsOn}
              floorContent={config.floor?.parkingOutline ? (
                <group position={[config.modelPosition[0], 0, config.modelPosition[2]]}>
                  <Suspense fallback={null}>
                    <ParkingOutline {...config.floor.parkingOutline} lightsOn={lightsOn} />
                  </Suspense>
                </group>
              ) : null}
            />
            <Suspense fallback={null}>
              <SceneVideoScreen {...garageVideoScreen} />
            </Suspense>
            <GarageTools />
            <VehicleModel
              config={config}
              lightsOn={lightsOn}
              animationPlaying={animationPlaying}
              showInterestPoints={introDone && !interiorOpen}
              placing={placingActive}
              drafts={drafts}
              editingKey={editingKey}
              onPlace={placePoint}
              onRetarget={retargetPoint}
              onHover={setHover}
            />
            {promoProjects.map(({ info, texture, ...frame }) => (
              <ScenePromoFrame
                key={info.id}
                {...frame}
                lightOn={lightsOn}
                projectId={info.id}
                onProjectFocusChange={handleProjectFocusChange}
                interactive={introDone && !interiorOpen}
              >
                <FluidDisplacementPoster url={texture} />
              </ScenePromoFrame>
            ))}
          </Suspense>
          {config.bloomEnabled && config.glow > 0 ? (
            <Bloom glow={config.glow} />
          ) : null}
          {/* {import.meta.env.DEV ? <ScenePerfProbe /> : null} */}
          {/* {import.meta.env.DEV ? <SceneTriangleProbe /> : null} */}
        </SheetProvider>
      </Canvas>
      <ProjectInfoPanel
        project={selectedPoster?.info ?? null}
        onClose={projectSelection?.close ?? null}
        desktopPosterLeft={selectedPoster ? getDesktopPosterLeft(selectedPoster) : undefined}
      />
      {/* {import.meta.env.DEV ? <ScenePerfPanel /> : null} */}
      {/* {import.meta.env.DEV ? <SceneTriangleWindow /> : null} */}
      {import.meta.env.DEV ? (
        <Leva
          titleBar={{ title: "Сцена", drag: true, filter: true }}
        />
      ) : null}
      {/* {import.meta.env.DEV ? (
      <PointPlacerPanel
        active={placingActive}
        label="Точки"
        hint="Короткий клик ставит точку. У раскрытой точки клик по модели заменяет координаты. Протяжка только крутит камеру."
        points={drafts}
        hover={hover}
        onToggle={() => {
          setPlacing((value) => !value);
          setHover(null);
        }}
        onUpdate={updatePoint}
        onRemove={removePoint}
        onClear={() => setDrafts([])}
        onEditingChange={setEditingKey}
        onLoadCurrent={() => setDrafts(fromInterestPoints(config.interestPoints ?? []))}
      />
    ) : null} */}
    </>
  );
}
