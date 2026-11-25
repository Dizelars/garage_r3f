import { Color, Vector2 } from "three";
import { pastelIntensity, pastelLightness, pastelSaturation } from "./fluidConfig";

export type Resolution = {
  width: number;
  height: number;
};

export function getResolution(base: number, aspect: number): Resolution {
  const long = Math.round(base * (aspect < 1 ? 1 / aspect : aspect));
  const short = Math.round(base);
  return aspect >= 1 ? { width: long, height: short } : { width: short, height: long };
}

export function getSplatRadius(radius: number, aspect: number): number {
  return aspect > 1 ? radius * aspect : radius;
}

/** Keeps splat force isotropic on non-square targets. */
export function correctDelta(delta: Vector2, aspect: number): Vector2 {
  if (aspect < 1) {
    delta.x *= aspect;
  } else {
    delta.y /= aspect;
  }
  return delta;
}

export function getPastelColor(hue: number): Color {
  return new Color()
    .setHSL(hue, pastelSaturation, pastelLightness)
    .multiplyScalar(pastelIntensity);
}
