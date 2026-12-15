import { useRef, useState } from "react";
import { Html } from "@react-three/drei";
import type { Group, Object3D } from "three";
import type { CameraShot, InterestPoint } from "entities/model/types";
import { focusCamera, releaseCamera } from "../camera/cameraFocus";
import { readCameraShot } from "../camera/readCameraShot";
import { sceneControls } from "../camera/sceneControls";
import { usePointOcclusion } from "./usePointOcclusion";

type InterestPointsProps = {
  points: InterestPoint[];
  occluder: Object3D;
};

const cardCorners = ["top-left", "top-right", "bottom-right", "bottom-left"] as const;

function pointClassName(opened: boolean, occluded: boolean): string {
  const names = ["interest-point"];
  if (opened) {
    names.push("opened");
  }
  if (occluded && !opened) {
    names.push("occluded");
  }
  return names.join(" ");
}

function stopPointer(event: { stopPropagation: () => void }) {
  event.stopPropagation();
}

function InterestPointView({
  point,
  opened,
  occluder,
  onOpen,
  onClose,
}: {
  point: InterestPoint;
  opened: boolean;
  occluder: Object3D;
  onOpen: () => void;
  onClose: () => void;
}) {
  const anchor = useRef<Group>(null);
  const occluded = usePointOcclusion(anchor, occluder);

  return (
    <group ref={anchor} position={point.position}>
      <Html
        center
        distanceFactor={7}
        zIndexRange={opened ? [12, 0] : [4, 0]}
        wrapperClass="interest-point-wrap"
      >
        <div className={pointClassName(opened, occluded)}>
          <button
            type="button"
            className="interest-point__dot"
            aria-expanded={opened}
            aria-label={point.title}
            onPointerDown={stopPointer}
            onClick={(event) => {
              event.stopPropagation();
              if (opened) {
                onClose();
                return;
              }
              onOpen();
            }}
          >
            <span className="interest-point__pulse" />
            <span className="interest-point__pulse interest-point__pulse--delay" />
          </button>
          {opened ? (
            <div className="interest-point__card" role="dialog" aria-label={point.title}>
              <div className="interest-point__corners" aria-hidden="true">
                {cardCorners.map((corner) => (
                  <svg
                    key={corner}
                    className={`interest-point__corner interest-point__corner--${corner}`}
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <path d="M.5 24V10.5L10.5.5H24" stroke="currentColor" />
                  </svg>
                ))}
              </div>
              <header className="interest-point__header">
                <p className="interest-point__label">Об элементе</p>
                <button
                  type="button"
                  className="interest-point__x"
                  aria-label="Закрыть"
                  onPointerDown={stopPointer}
                  onClick={(event) => {
                    event.stopPropagation();
                    onClose();
                  }}
                >
                  <svg width="9" height="9" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeLinecap="round" />
                  </svg>
                </button>
              </header>
              <div className="interest-point__body">
                <p className="interest-point__title">{point.title}</p>
                <p className="interest-point__text">{point.description}</p>
              </div>
              <button
                type="button"
                className="interest-point__close"
                onPointerDown={stopPointer}
                onClick={(event) => {
                  event.stopPropagation();
                  onClose();
                }}
              >
                Закрыть
                <svg width="11" height="11" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M4.5 13.5l9-9m-7 0h7v7"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          ) : null}
        </div>
      </Html>
    </group>
  );
}

export function InterestPoints({ points, occluder }: InterestPointsProps) {
  const [openedId, setOpenedId] = useState<string | null>(null);
  const returnShot = useRef<CameraShot | null>(null);

  const restoreCamera = () => {
    const shot = returnShot.current;
    returnShot.current = null;
    if (shot) {
      focusCamera(shot);
      return;
    }
    releaseCamera();
  };

  const openPoint = (point: InterestPoint) => {
    if (point.camera) {
      // Первый подлёт в сессии — запоминаем орбиту пользователя; при смене точки не перезаписываем.
      if (!returnShot.current) {
        const controls = sceneControls.current;
        if (controls) {
          returnShot.current = readCameraShot(controls);
        }
      }
      focusCamera(point.camera);
    }
    setOpenedId(point.id);
  };

  const closePoint = (point: InterestPoint) => {
    if (point.camera) {
      restoreCamera();
    }
    setOpenedId(null);
  };

  return (
    <>
      {points.map((point) => (
        <InterestPointView
          key={point.id}
          point={point}
          opened={openedId === point.id}
          occluder={occluder}
          onOpen={() => {
            openPoint(point);
          }}
          onClose={() => {
            closePoint(point);
          }}
        />
      ))}
    </>
  );
}
