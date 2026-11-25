export type FluidSettings = {
  simResolution: number;
  dyeResolution: number;
  pressureIterations: number;
  pressure: number;
  curl: number;
  velocityDissipation: number;
  densityDissipation: number;
  splatRadius: number;
  splatForce: number;
  maxDye: number;
};

export const defaultFluidSettings: FluidSettings = {
  simResolution: 128,
  dyeResolution: 512,
  pressureIterations: 20,
  pressure: 0.8,
  curl: 20,
  velocityDissipation: 0.4,
  densityDissipation: 0.9,
  splatRadius: 0.003,
  splatForce: 6000,
  maxDye: 0.6,
};

export const fluidMaxDt = 1 / 60;
// Dye decays roughly as e^(-densityDissipation * t); after this the residue is invisible.
export const fluidIdleSeconds = 6;

export const pastelSaturation = 0.8;
export const pastelLightness = 0.7;
export const pastelIntensity = 0.12;
export const pastelHueSpeed = 0.12;
export const fluidOpacity = 0.7;
