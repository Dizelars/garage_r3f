import { useEffect, useMemo, type ReactNode } from "react";
import type { GroupProps } from "@react-three/fiber";
import { MeshStandardMaterial } from "three";
import { FrameCanvasContext } from "./frameCanvasContext";
import {
  canvasColor,
  canvasMargin,
  canvasSurfaceZ,
  contentOffset,
  frameColor,
  highlightColor,
  highlightDamping,
  highlightGlow,
  type FrameSize,
} from "./promoFrameConfig";
import { useEmissiveFade } from "./useEmissiveFade";
import { createFrameGeometry } from "./utils/frameGeometry";

export function PictureFrame({
  width,
  height,
  highlighted = false,
  canvasEvents,
  children,
}: FrameSize & {
  highlighted?: boolean;
  canvasEvents?: Pick<GroupProps, "onClick" | "onPointerOver" | "onPointerOut">;
  children?: ReactNode;
}) {
  const frameGeometry = useMemo(() => createFrameGeometry({ width, height }), [width, height]);
  const frameMaterial = useMemo(() => new MeshStandardMaterial({
    color: frameColor,
    roughness: 0.45,
    metalness: 0.25,
    emissive: highlightColor,
    emissiveIntensity: 0,
  }), []);
  const canvasMaterial = useMemo(() => new MeshStandardMaterial({
    color: canvasColor,
    roughness: 0.95,
    metalness: 0,
  }), []);
  const canvasSize = useMemo<FrameSize>(() => ({ width, height }), [width, height]);
  useEmissiveFade(frameMaterial, highlighted, highlightGlow, highlightDamping);

  useEffect(() => {
    return () => {
      frameGeometry.dispose();
    };
  }, [frameGeometry]);

  useEffect(() => {
    return () => {
      frameMaterial.dispose();
      canvasMaterial.dispose();
    };
  }, [frameMaterial, canvasMaterial]);

  return (
    <group>
      <mesh geometry={frameGeometry} material={frameMaterial} />
      <group {...canvasEvents}>
        <mesh position={[0, 0, canvasSurfaceZ / 2]} material={canvasMaterial}>
          <boxGeometry args={[width - canvasMargin * 2, height - canvasMargin * 2, canvasSurfaceZ]} />
        </mesh>
        <FrameCanvasContext.Provider value={canvasSize}>
          <group position={[0, 0, canvasSurfaceZ + contentOffset]}>
            {children}
          </group>
        </FrameCanvasContext.Provider>
      </group>
    </group>
  );
}
