/** Макс. `environment.intensity` в Theatre (= полная яркость, фары гаснут). */
export const theatreEnvIntensityMax = 0.8;

/** Общий master света сцены: Theatre × UI-кнопка. */
export const sceneLightMaster = {
  /** Абсолютная интенсивность из Theatre `environment.intensity` (0…theatreEnvIntensityMax). */
  theatre: 0,
  /** 0..1 от кнопки «Свет», с damp в SceneLightDriver. */
  ui: 1,
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Theatre → 0..1 относительно максимума (0.8). */
export function getTheatreLightFade(): number {
  return clamp01(sceneLightMaster.theatre / theatreEnvIntensityMax);
}

/** Итоговый уровень гаражного света (0 = темно, 1 = полная яркость). */
export function getGarageLightLevel(): number {
  return sceneLightMaster.ui * getTheatreLightFade();
}

/** Уровень фар: горит в темноте, гаснет при theatre ≥ 0.8. */
export function getHeadlightLevel(): number {
  return 1 - getGarageLightLevel();
}
