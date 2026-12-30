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
import type { ModelId } from "entities/model/pages";
import type { SceneConfig } from "entities/model/types";
import { ProjectInfoPanel } from "shared/ui/projectInfoPanel/ProjectInfoPanel";
import {
  defaultEnablePan,
  defaultMaxPolarAngle,
  defaultMinPolarAngle,
  getCameraSettings,
} from "./camera/camera";
import { applyCameraPan, sceneControls } from "./camera/sceneControls";
import { getCameraSheet } from "./camera/theatreCamera";
import { Bloom } from "./environment/Bloom";
// import { GroundMist } from "./environment/GroundMist";
// import { ConcreteFloor } from "./environment/ConcreteFloor";
// import { DockReflection } from "./environment/DockReflection";
import { GarageRoom } from "./garage/GarageRoom";
import { ParkingOutline } from "./garage/ParkingOutline";
import { VideoScreen } from "./garage/VideoScreen";
import { VideoScreenDebug } from "./garage/VideoScreenDebug";
import { GarageTools } from "./garage/tools/Tools";
import { envIntensityMax, envIntensityMin, SceneEnvironment } from "./environment/SceneEnvironment";
import { TheatreEnvironmentRig } from "./environment/TheatreEnvironmentRig";
import { VehicleModel } from "./vehicle/VehicleModel";
import { PointPlacerPanel } from "./points/PointPlacer";
import { CameraRig } from "./camera/CameraRig";
import { CameraDebug } from "./camera/CameraDebug";
import { TheatreCameraRig } from "./camera/TheatreCameraRig";
import { LockedControlsUpdate } from "./camera/LockedControlsUpdate";
import { SceneLightDriver } from "./lights/SceneLightDriver";
import { IntroSequence } from "./intro/IntroSequence";
import type { IntroPhase } from "./intro/introPlayback";
import { SceneLoadingReporter } from "./loading/SceneLoadingReporter";
import { ScenePerfPanel, ScenePerfProbe, SceneTriangleProbe, SceneTriangleWindow } from "./perf/ScenePerf";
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
import { LevaClosedFolders } from "./debug/LevaClosedFolders";
// import { editable as e } from "@theatre/r3f";
if (import.meta.env.DEV) {
  void import("./camera/theatreStudio");
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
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
  modelId: ModelId;
  interiorOpen: boolean;
  sceneScaled: boolean;
  animationOpen: boolean;
  beaconsOn: boolean;
  lightsOn: boolean;
  pointsVisible: boolean;
  introPhase: IntroPhase;
  onIntroEnd: () => void;
  onSelectVehicle: (id: ModelId) => void;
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
    controls.minDistance = minDistance;
    controls.maxDistance = getCameraSettings(width).maxDistance;
    // В DEV обзор крутится из Leva «Камера.Обзор»; тут — прод-дефолт.
    // if (!import.meta.env.DEV) {
      controls.minPolarAngle = defaultMinPolarAngle;
      controls.maxPolarAngle = defaultMaxPolarAngle;
      applyCameraPan(controls, defaultEnablePan);
    // }
  }, [controls, minDistance, width]);

  return null;
}

export function GarageScene({
  config,
  modelId,
  interiorOpen,
  sceneScaled,
  animationOpen,
  beaconsOn,
  lightsOn,
  pointsVisible,
  introPhase,
  onIntroEnd,
  onSelectVehicle,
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
  const [debugPanelsVisible, setDebugPanelsVisible] = useState(false);
  const [levaCollapsed, setLevaCollapsed] = useState(true);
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

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "h" && event.key !== "H") {
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      if (isTypingTarget(event.target)) {
        return;
      }
      event.preventDefault();
      setDebugPanelsVisible((visible) => {
        if (visible) {
          setPlacing(false);
          setHover(null);
          setEditingKey(null);
        } else {
          setLevaCollapsed(true);
        }
        return !visible;
      });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!import.meta.env.DEV) {
      return;
    }
    void import("./camera/theatreStudio").then(({ setTheatreStudioVisible }) => {
      setTheatreStudioVisible(debugPanelsVisible);
    });
  }, [debugPanelsVisible]);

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
          {import.meta.env.DEV ? <CameraDebug /> : null}
          <TheatreCameraRig />
          <TheatreEnvironmentRig />
          <SceneLightDriver lightsOn={lightsOn} />
          <IntroSequence
            playing={introPhase === "playing"}
            onEnd={onIntroEnd}
          />
          {/* {config.floor ? <ConcreteFloor floor={config.floor} /> : null}
        {config.reflection ? <DockReflection reflection={config.reflection} /> : null} */}
          <SceneEnvironment config={config} />
          <Suspense fallback={null}>
            <GarageRoom
              floorContent={config.floor?.parkingOutline ? (
                <group position={[config.modelPosition[0], 0, config.modelPosition[2]]}>
                  <Suspense fallback={null}>
                    <ParkingOutline {...config.floor.parkingOutline} />
                  </Suspense>
                </group>
              ) : null}
            />
            <Suspense fallback={null}>
              <SceneVideoScreen
                {...garageVideoScreen}
                interactive={introDone && !interiorOpen}
                modelId={modelId}
                onSelectVehicle={onSelectVehicle}
              />
            </Suspense>
            <GarageTools />
            {/* <Suspense fallback={null}>
              <GroundMist />
            </Suspense> */}
            <VehicleModel
              config={config}
              animationOpen={animationOpen}
              beaconsOn={beaconsOn}
              showInterestPoints={introDone && !interiorOpen && pointsVisible}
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
                lightOn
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
          {import.meta.env.DEV && debugPanelsVisible ? <ScenePerfProbe /> : null}
          {import.meta.env.DEV && debugPanelsVisible ? <SceneTriangleProbe /> : null}
        </SheetProvider>
      </Canvas>
      <ProjectInfoPanel
        project={selectedPoster?.info ?? null}
        onClose={projectSelection?.close ?? null}
        desktopPosterLeft={selectedPoster ? getDesktopPosterLeft(selectedPoster) : undefined}
      />
      {import.meta.env.DEV ? (
        <>
          {/* Всегда в DOM: иначе useControls сам поднимает дефолтную открытую Leva. */}
          <LevaClosedFolders />
          <Leva
            hidden={!debugPanelsVisible}
            collapsed={{ collapsed: levaCollapsed, onChange: setLevaCollapsed }}
            titleBar={{
              title: "Сцена",
              drag: true,
              filter: true,
              // Левее кнопок Theatre (bell / … / settings)
              position: { x: -140, y: 0 },
            }}
          />
          {debugPanelsVisible ? (
            <>
              <div className="scene-debug-stack">
                <SceneTriangleWindow />
                <ScenePerfPanel />
              </div>
              <PointPlacerPanel
                active={placingActive}
                label="Разметка"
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
            </>
          ) : null}
        </>
      ) : null}
    </>
  );
}
