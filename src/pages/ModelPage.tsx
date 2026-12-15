import { lazy, Suspense, useEffect, useState } from "react";
import type { ModelPageData } from "entities/model/types";
import { FleetGallery } from "features/gallery/FleetGallery";
import { ModelHeader } from "features/header/ModelHeader";
import { Panorama } from "features/panorama/Panorama";
import { TechSpec } from "features/specs/TechSpec";
import { SceneControls } from "features/scene/SceneControls";
import { ModelLoader } from "features/loader/ModelLoader";
import type { IntroPhase } from "shared/scene/intro/introPlayback";

// Отдельный чанк, чтобы three/drei/theatre не задерживали экран загрузки.
const GarageScene = lazy(() =>
  import("shared/scene/GarageScene").then((module) => ({ default: module.GarageScene })),
);

const loaderTitle = "Гараж ЦОДД";

type ModelPageProps = {
  page: ModelPageData;
};

function parkShift(): string {
  const width = window.innerWidth;
  const landscape = window.matchMedia("(orientation: landscape)").matches;
  if (width <= 576 || (width <= 900 && landscape)) {
    return "translateY(15px)";
  }
  return "translateY(0)";
}

export function ModelPage({ page }: ModelPageProps) {
  const [sceneStarted, setSceneStarted] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [parkOpen, setParkOpen] = useState(true);
  const [parkTransform, setParkTransform] = useState<string | undefined>(undefined);
  const [arrowRotated, setArrowRotated] = useState(true);
  const [sceneScaled, setSceneScaled] = useState(false);
  const [overlayActive, setOverlayActive] = useState(false);
  const [chromeHidden, setChromeHidden] = useState(false);
  const [sliderHidden, setSliderHidden] = useState(false);
  const [interiorOpen, setInteriorOpen] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [interiorLabel, setInteriorLabel] = useState(page.interior?.enterLabel ?? "");
  const [animationPlaying, setAnimationPlaying] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);
  const [pointsVisible, setPointsVisible] = useState(false);
  const [introPhase, setIntroPhase] = useState<IntroPhase>("waiting");
  const [activeSlide, setActiveSlide] = useState(() => {
    const index = page.gallery.findIndex((slide) => slide.active);
    return index < 0 ? 0 : index;
  });

  const togglePark = () => {
    if (parkOpen) {
      setParkTransform(parkShift());
      setArrowRotated(false);
    } else {
      setParkTransform("translateY(74%)");
      setArrowRotated(true);
    }
    setParkOpen((open) => !open);
  };

  const collapseSpecs = () => {
    setCollapsed(true);
  };

  const toggleSpecs = () => {
    setCollapsed((value) => !value);
    if (!parkOpen) {
      togglePark();
    }
  };

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const insideSpecs = Boolean(target.closest(".tech_spec"));
      const insidePark = Boolean(target.closest(".auto_park_wrapper"));
      const insideSceneUi = Boolean(target.closest(
        ".scene-controls, .interest-point, .point-placer, .project-info-panel, #leva__root",
      ));
      const width = window.innerWidth;

      if ((!insideSpecs && !insideSceneUi) || (width <= 1200 && insideSpecs)) {
        collapseSpecs();
      }

      if (!insidePark && !insideSceneUi && !parkOpen) {
        togglePark();
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [parkOpen]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const active = document.activeElement;
      if (!(active instanceof HTMLCanvasElement)) {
        return;
      }

      if (!collapsed) {
        collapseSpecs();
      } else if (!parkOpen) {
        togglePark();
      }
      window.focus();
    }, 100);

    return () => window.clearInterval(timer);
  }, [collapsed, parkOpen]);

  const handleParkControl = () => {
    if (!collapsed) {
      collapseSpecs();
    } else if (window.matchMedia("(orientation: landscape)").matches) {
      const titles = document.querySelector<HTMLElement>(".tech_spec__titles");
      const button = document.querySelector<HTMLElement>(".tech_spec__btn");
      const interior = document.querySelector<HTMLElement>(".tech_spec__interior");
      if (titles) {
        titles.style.height = "auto";
      }
      if (button) {
        button.style.display = "block";
      }
      if (interior) {
        interior.style.zIndex = "auto";
      }
    }

    togglePark();
  };

  const handleInterior = () => {
    if (!page.interior || transitioning) {
      return;
    }

    const opening = !interiorOpen;
    setTransitioning(true);
    setSceneScaled(true);
    setOverlayActive(true);
    setInteriorLabel(opening ? page.interior.exitLabel : page.interior.enterLabel);

    window.setTimeout(() => {
      setChromeHidden((value) => !value);
      setSceneScaled(false);
      setOverlayActive(false);
      setSliderHidden((value) => !value);
      setInteriorOpen(opening);
      setTransitioning(false);
    }, 1500);
  };

  return (
    <>
      <ModelLoader
        title={loaderTitle}
        onBackdropReady={() => setSceneStarted(true)}
        onEnter={() => setIntroPhase("playing")}
      />
      {/* <ModelHeader backHref={page.backHref} /> */}
      {/* <TechSpec
        title={page.title}
        missionHtml={page.missionHtml}
        outfit={page.outfit}
        collapsed={collapsed}
        hidden={chromeHidden}
        onToggle={toggleSpecs}
      /> */}
      {/* <FleetGallery
        slides={page.gallery}
        hidden={chromeHidden}
        sliderHidden={sliderHidden}
        transform={parkTransform}
        arrowRotated={arrowRotated}
        onToggle={handleParkControl}
        onSlideClick={setActiveSlide}
        activeIndex={activeSlide}
      /> */}
      <SceneControls
        chromeHidden={chromeHidden}
        introReady={introPhase === "done"}
        pointsAvailable={Boolean(page.scene.interestPoints?.length)}
        pointsVisible={pointsVisible}
        onPointsToggle={() => setPointsVisible((value) => !value)}
        animationAvailable={Boolean(page.scene.animated)}
        animationPlaying={animationPlaying}
        onAnimationToggle={() => setAnimationPlaying((value) => !value)}
        lightsOn={lightsOn}
        onLightsToggle={() => setLightsOn((value) => !value)}
        interiorAvailable={Boolean(page.interior)}
        interiorOpen={interiorOpen}
        interiorLabel={interiorLabel}
        onInteriorClick={handleInterior}
        arSrc={page.arSrc}
        qrSrc={page.qrSrc}
      />
      {sceneStarted ? (
        <Suspense fallback={null}>
          <GarageScene
            config={page.scene}
            interiorOpen={interiorOpen}
            sceneScaled={sceneScaled}
            animationPlaying={animationPlaying && !interiorOpen}
            lightsOn={lightsOn}
            pointsVisible={pointsVisible}
            introPhase={introPhase}
            onIntroEnd={() => setIntroPhase("done")}
          />
        </Suspense>
      ) : null}
      <div id="overlay" className={overlayActive ? "active" : undefined} />
      {page.panorama ? <Panorama tour={page.panorama} active={interiorOpen} /> : null}
    </>
  );
}
