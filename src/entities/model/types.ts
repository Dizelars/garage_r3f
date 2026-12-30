export type Vec3 = [number, number, number];

export type ParkingOutlineConfig = {
  width: number;
  height: number;
  text: string;
  color: string;
};

export type FloorConfig = {
  radius: number;
  textureSize: number;
  tileMeters: number;
  slabs: number;
  y: number;
  normalScale: [number, number];
  parkingOutline?: ParkingOutlineConfig;
};

export type ReflectionConfig = {
  mirrorY: number;
  strength: number;
  scale: number;
};

export type CameraShot = {
  position: Vec3;
  target: Vec3;
};

export type CameraLock = {
  minPolarAngle?: number;
  maxPolarAngle?: number;
  minAzimuthAngle?: number;
  maxAzimuthAngle?: number;
  minDistance?: number;
  maxDistance?: number;
  enableRotate?: boolean;
  enableZoom?: boolean;
  enablePan?: boolean;
};

export type InterestPoint = {
  id: string;
  title: string;
  description: string;
  position: Vec3;
  camera?: CameraShot;
};

export type HeadlightBeamConfig = {
  position: Vec3;
  /** Локальный оффсет прицела относительно фары (куда бьёт луч). */
  target: Vec3;
  rotation?: Vec3;
  scale?: number;
  /** Радиус volumetric-конуса у источника (под размер стекла фары). */
  radiusTop?: number;
  /** Радиус volumetric-конуса у дальнего конца. */
  radiusBottom?: number;
  angle?: number;
  penumbra?: number;
  intensity?: number;
  distance?: number;
  opacity?: number;
  attenuation?: number;
  anglePower?: number;
  color?: string;
};

export type HeadlightsConfig = {
  beams: HeadlightBeamConfig[];
  /** Материалы фар/стопов: emissive горит при низком уровне света гаража. */
  lampMaterials?: string[];
};

export type SceneConfig = {
  modelUrl: string;
  draco: string;
  environment: string;
  modelScale: number;
  modelPosition: Vec3;
  modelRotationY: number;
  metalness?: number;
  skyHeight: number;
  skyRadius: number;
  skyResolution: number;
  environmentIntensity: number;
  toneMappingExposure: number;
  bloomEnabled: boolean;
  glow: number;
  minDistance?: number;
  floor: FloorConfig | null;
  reflection: ReflectionConfig | null;
  animated?: boolean;
  /** Клип «Amber beacons | double flash» — отдельная кнопка маячков. */
  beacons?: boolean;
  interestPoints?: InterestPoint[];
  headlights?: HeadlightsConfig;
};

export type OutfitItem = {
  src: string;
  alt: string;
  labelHtml: string;
};

export type GallerySlide = {
  href: string;
  src: string;
  alt: string;
  active: boolean;
};

export type InteriorContent = {
  id: string;
  title: string;
  enterLabel: string;
  exitLabel: string;
};

export type PanoramaSpot = {
  toRoom: string;
  position: Vec3;
  phiStart: number;
};

export type PanoramaRoom = {
  id: string;
  src: string;
  phiStart: number;
  spots: PanoramaSpot[];
};

export type PanoramaTour = {
  rooms: PanoramaRoom[];
  initialRoom: string;
};

export type PageContent = {
  backHref: string;
  title: string;
  missionHtml: string;
  outfit: OutfitItem[];
  gallery: GallerySlide[];
  interior: InteriorContent | null;
  qrSrc: string;
  arSrc: string;
};

export type ModelPageData = PageContent & {
  id: string;
  scene: SceneConfig;
  panorama: PanoramaTour | null;
};
