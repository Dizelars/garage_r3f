import { ArButton } from "features/ar/ArButton";
import { SceneControlButton } from "./SceneControlButton";
import {
  AnimationIcon,
  AnimationStopIcon,
  InteriorEnterIcon,
  InteriorExitIcon,
  LightOffIcon,
  LightOnIcon,
  PointsIcon,
  SoundOffIcon,
  SoundOnIcon,
} from "./sceneControlIcons";

type SceneControlsProps = {
  chromeHidden: boolean;
  introReady: boolean;
  pointsAvailable: boolean;
  pointsVisible: boolean;
  onPointsToggle: () => void;
  animationAvailable: boolean;
  animationPlaying: boolean;
  onAnimationToggle: () => void;
  lightsOn: boolean;
  onLightsToggle: () => void;
  audioPlaying: boolean;
  onAudioToggle: () => void;
  interiorAvailable: boolean;
  interiorOpen: boolean;
  interiorLabel: string;
  onInteriorClick: () => void;
  arSrc: string;
  qrSrc: string;
};

export function SceneControls({
  chromeHidden,
  introReady,
  pointsAvailable,
  pointsVisible,
  onPointsToggle,
  animationAvailable,
  animationPlaying,
  onAnimationToggle,
  lightsOn,
  onLightsToggle,
  audioPlaying,
  onAudioToggle,
  interiorAvailable,
  interiorOpen,
  interiorLabel,
  onInteriorClick,
  arSrc,
  qrSrc,
}: SceneControlsProps) {
  const sceneToolsHidden = chromeHidden || !introReady;

  return (
    <div className="scene-controls" aria-label="Управление сценой">
      <ArButton arSrc={arSrc} qrSrc={qrSrc} />

      {interiorAvailable ? (
        <SceneControlButton
          label={interiorLabel}
          active={interiorOpen}
          onClick={onInteriorClick}
        >
          {interiorOpen ? <InteriorExitIcon /> : <InteriorEnterIcon />}
        </SceneControlButton>
      ) : null}

      <SceneControlButton
        label="Точки"
        active={pointsVisible}
        hidden={sceneToolsHidden || !pointsAvailable}
        onClick={onPointsToggle}
      >
        <PointsIcon />
      </SceneControlButton>

      <SceneControlButton
        label={lightsOn ? "Свет вкл" : "Свет выкл"}
        active={lightsOn}
        hidden={sceneToolsHidden}
        onClick={onLightsToggle}
      >
        {lightsOn ? <LightOnIcon /> : <LightOffIcon />}
      </SceneControlButton>

      <SceneControlButton
        label={audioPlaying ? "Звук вкл" : "Звук выкл"}
        active={audioPlaying}
        hidden={chromeHidden}
        onClick={onAudioToggle}
      >
        {audioPlaying ? <SoundOnIcon /> : <SoundOffIcon />}
      </SceneControlButton>

      <SceneControlButton
        label={animationPlaying ? "Стоп" : "Анимация"}
        active={animationPlaying}
        hidden={sceneToolsHidden || !animationAvailable}
        onClick={onAnimationToggle}
      >
        {animationPlaying ? <AnimationStopIcon /> : <AnimationIcon />}
      </SceneControlButton>
    </div>
  );
}
