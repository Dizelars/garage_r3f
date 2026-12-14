import type { Vector3Tuple } from "three";
import type { ProjectInfo } from "shared/ui/projectInfoPanel/ProjectInfoPanel";

type PromoProject = {
  info: ProjectInfo;
  texture: string;
  position: Vector3Tuple;
  rotation: Vector3Tuple;
  scale: number;
  width: number;
  height: number;
};

export const promoProjects: readonly PromoProject[] = [
  {
    info: {
      id: "electrosudno",
      title: "Речной транспорт Москвы",
      description: "Путеводитель по речному электротранспорту Москвы с быстрой навигацией, который знакомит с маршрутами и причалами через 3D-модель электросудна, панорамы 360°, дополненную реальность (AR) и интеграцию с внешними сервисами для перехода к тарифам, аудиогидам и отслеживанию судов в реальном времени.",
      href: "https://electrosudno.ru",
      screenshots: [
        { src: "media/images/projects_info/electrosudno/1.png", alt: "Интерактивная 3D-модель электросудна" },
        { src: "media/images/projects_info/electrosudno/2.png", alt: "Панорама зала речного причала" },
        { src: "media/images/projects_info/electrosudno/3.png", alt: "Обзор электросудна и его оснащения с режимом AR" },
        { src: "media/images/projects_info/electrosudno/4.png", alt: "Карты маршрутов речного электротранспорта Москвы" },
      ],
    },
    texture: "media/images/posters/electrosudno.png",
    position: [-2.8, 1.077, -2.896],
    rotation: [0, Math.PI / 2, 0],
    scale: 0.6,
    width: 0.82,
    height: 1.4,
  },
];
