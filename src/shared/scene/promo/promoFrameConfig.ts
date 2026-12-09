import type { Vector3Tuple } from "three";

export type FrameSize = {
  width: number;
  height: number;
};

export const defaultCanvasSize: FrameSize = { width: 1.2, height: 1.2 };

export const frameBorder = 0.035;
export const frameDepth = 0.045;
export const frameBevel = 0.003;
export const frameColor = "#141414";

export const canvasInset = 0.012;
export const canvasMargin = 0.0005;
export const canvasColor = "#ebe7e0";
export const canvasSurfaceZ = frameDepth - canvasInset;
export const contentOffset = 0.001;

export const lampGap = 0.1;
export const lampReach = 0.2;
export const lampRise = 0.09;
export const lampWidthRatio = 0.7;
export const lampAimDrop = 0.15;
export const lampBarRadius = 0.013;
export const lampStrutRadius = 0.004;
export const lampMountSize: Vector3Tuple = [0.075, 0.075, 0.035];
export const lampColor = "#1b1b1b";
export const lampGlowColor = "#fff1d6";
export const lampGlow = 4;

export const lampLightColor = "#ffe2b8";
export const lampIntensity = 2;
export const lampAngle = Math.PI / 3;
export const lampPenumbra = 0.9;
export const lampDecay = 2;
export const lampDistance = 4;

export const highlightColor = "#67a843";
export const highlightGlow = 1.5;
export const highlightDamping = 12;

export const clickTolerance = 2;
export const posterPadding = 1.35;
export const posterOrbitAzimuth = (25 * Math.PI) / 180;
export const posterOrbitPolar = (15 * Math.PI) / 180;
export const posterMinZoom = 0.55;
export const posterMaxZoom = 1.4;
