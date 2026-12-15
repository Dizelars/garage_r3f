import type { ModelId } from "entities/model/pages";
import { pageContent } from "entities/model/pageContent";

export type FleetSpec = {
  label: string;
  value: string;
};

/** Экипировка в панели выбора. */
export type FleetOutfitItem = {
  /** Путь до SVG: media/images/modelPage/outfit/... */
  src: string;
  /** Подпись под иконкой. */
  label: string;
};

/** Редактируемые тексты для панели выбора транспорта. */
export type FleetCatalogEntry = {
  id: ModelId;
  /** Короткое имя в заголовке: «Пикап», «Кроссовер». */
  name: string;
  /** Служба над заголовком. Если не задано — берётся pageContent.title. */
  service?: string;
  /** Текст блока «Задача». Если не задано — берётся pageContent.missionHtml (strip). */
  task?: string;
  /** Технические характеристики. */
  specs: FleetSpec[];
  /** Экипировка: иконка + подпись. Все элементы попадают в панель. */
  outfit: FleetOutfitItem[];
};

export type FleetVehicle = {
  id: ModelId;
  name: string;
  service: string;
  task: string;
  thumbSrc: string;
  previewSrc: string;
  previewVideoSrc: string;
  outfit: FleetOutfitItem[];
  specs: FleetSpec[];
  href: string;
};

const previewFile: Record<ModelId, string> = {
  moto: "moto.png",
  kamaz: "kamaz.png",
  pickup: "pickup.png",
  bus: "bus.png",
  kater: "kater.png",
  velo: "velo.png",
  moskvich: "moskvich.png",
};

const previewVideo: Record<ModelId, string> = {
  moto: "moto.mp4",
  kamaz: "kamaz.mp4",
  pickup: "pickup.mp4",
  bus: "bus.mp4",
  kater: "kater.mp4",
  velo: "velo.mp4",
  moskvich: "moskvich.mp4",
};

function stripHtml(html: string): string {
  return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Каталог моделей для UI выбора транспорта.
 * Правь тексты / outfit здесь — они сразу попадут в вёрстку панели.
 * Порядок элементов = порядок карточек сверху.
 */
export const fleetCatalog: FleetCatalogEntry[] = [
  {
    id: "moto",
    name: "Мотопатруль",
    task: "Регулировка движения на затрудненных участках. Помощь при поломке или ДТП",
    specs: [
      { label: "Двигатель", value: "0.8 л, бензин" },
      { label: "Мощность", value: "95 л.с." },
      { label: "Привод", value: "Задний" },
      { label: "Экипаж", value: "1–2 человека" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_10.svg", label: "Дорожные конусы" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_4.svg", label: "Трос" },
      { src: "media/images/modelPage/outfit/moto/outfit_moto_1.svg", label: "Насос" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Аптечка" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_6.svg", label: "Пусковое устройство" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_7.svg", label: "Бланки европротокола" },
      { src: "media/images/modelPage/outfit/moto/outfit_moto_2.svg", label: "Курвиметр" },
      { src: "media/images/modelPage/outfit/moto/outfit_moto_3.svg", label: "Ремкомплект для колес" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_1.svg", label: "Огнетушитель" },
    ],
  },
  {
    id: "kamaz",
    name: "Дорожный патруль",
    task: "Помощь на месте аварий, буксировка неисправной и возвращение на колёса перевернувшейся техники, прикрытие места ДТП на скоростных магистралях, оформление европротоколов и регулировка движения",
    specs: [
      { label: "Двигатель", value: "11.8 л, дизель" },
      { label: "Мощность", value: "401 л.с." },
      { label: "Привод", value: "Полный" },
      { label: "Экипаж", value: "2–3 человека" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_1.svg", label: "Порошковые огнетушители" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Расширенная аптечка" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_1.svg", label: "Бензиновый генератор" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_2.svg", label: "Компрессор воздушный" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_6.svg", label: "Пусковое устройство" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_3.svg", label: "Инструменты" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_11.svg", label: "Гайковерт" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_7.svg", label: "Бланки европротокола" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_3.svg", label: "Гидравлический домкрат" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_4.svg", label: "Надувной домкрат" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_5.svg", label: "Жесткая сцепка" },
      { src: "media/images/modelPage/outfit/kamaz/outfit_kamaz_6.svg", label: "Временные дорожные знаки" },
    ],
  },
  {
    id: "pickup",
    name: "Дорожный патруль",
    task: "Регулировка движения на сложных участках УДС, помощь водителям при поломке или оформление европротокола при ДТП",
    specs: [
      { label: "Двигатель", value: "2.8 л, дизель" },
      { label: "Мощность", value: "204 л.с." },
      { label: "Привод", value: "Полный" },
      { label: "Экипаж", value: "2–4 человека" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_1.svg", label: "Огнетушитель" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Аптечка" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_3.svg", label: "Инструменты" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_4.svg", label: "Трос" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_12.svg", label: "Колодки" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_6.svg", label: "Пусковое устройство" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_7.svg", label: "Бланки европротокола" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_8.svg", label: "Cкладная лестница" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_9.svg", label: "Домкрат" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_10.svg", label: "Дорожные конусы" },
    ],
  },
  {
    id: "bus",
    name: "Мобильный ситуационный центр",
    task: "Сбор оперативной дорожно-транспортной информации и управление транспортной обстановкой из любой локации",
    specs: [
      { label: "Двигатель", value: "Дизель" },
      { label: "Мощность", value: "286 л.с." },
      { label: "Привод", value: "Задний" },
      { label: "Экипаж", value: "4–6 человек" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/bus/outfit_bus_1.svg", label: "Цифровая камера" },
      { src: "media/images/modelPage/outfit/bus/outfit_bus_2.svg", label: "Тепловизор" },
      { src: "media/images/modelPage/outfit/bus/outfit_bus_3.svg", label: "Камеры телеобзора" },
      { src: "media/images/modelPage/outfit/bus/outfit_bus_4.svg", label: "Конференц-зона" },
      { src: "media/images/modelPage/outfit/bus/outfit_bus_5.svg", label: "Сетевое оборудование" },
      { src: "media/images/modelPage/outfit/bus/outfit_bus_6.svg", label: "Рабочие места сотрудников" },
    ],
  },
  {
    id: "kater",
    name: "Водный патруль",
    task: "Мониторинг, фиксация нарушений движения и стоянки в акватории",
    specs: [
      { label: "Двигатель", value: "Подвесной" },
      { label: "Мощность", value: "150 л.с." },
      { label: "Привод", value: "Водомёт" },
      { label: "Экипаж", value: "2–4 человека" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/kater/outfit_kater_1.svg", label: "Радиостанции" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Аптечка" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_2.svg", label: "Планшетный компьютер" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_3.svg", label: "Сигнальная установка" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_4.svg", label: "Навигационное оборудование" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_5.svg", label: "Спасательное оборудование" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_6.svg", label: "Багор" },
      { src: "media/images/modelPage/outfit/kater/outfit_kater_7.svg", label: "АИС транспондер" },
    ],
  },
  {
    id: "velo",
    name: "Велопатруль",
    task: "В теплое время года помогает велосипедистам, водителям и пешеходам",
    specs: [
      { label: "Тип", value: "Электровелосипед" },
      { label: "Запас хода", value: "до 80 км" },
      { label: "Привод", value: "Задний" },
      { label: "Экипаж", value: "1 человек" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_1.svg", label: "Огнетушитель" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Аптечка" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_3.svg", label: "Инструменты" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_7.svg", label: "Бланки европротокола" },
      { src: "media/images/modelPage/outfit/velo/outfit_velo_1.svg", label: "Вода" },
      { src: "media/images/modelPage/outfit/velo/outfit_velo_2.svg", label: "Приложение «Помощник Москвы»" },
      { src: "media/images/modelPage/outfit/solaris_gray/outfit_solaris_gray_12.svg", label: "Жезл регулировщика" },
    ],
  },
  {
    id: "moskvich",
    name: "Служба помощи",
    task: "Помощь водителям на базе мобильных комплексов фотовидеофиксации. Помощь тем, кто столкнулся с трудностями на дороге, содействие городским службам, фиксация нарушений в потоке",
    specs: [
      { label: "Двигатель", value: "Электро" },
      { label: "Мощность", value: "163 л.с." },
      { label: "Привод", value: "Передний" },
      { label: "Экипаж", value: "2–4 человека" },
    ],
    outfit: [
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_1.svg", label: "Огнетушитель" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_2.svg", label: "Аптечка" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_3.svg", label: "Инструменты" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_4.svg", label: "Трос" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_6.svg", label: "Пусковое устройство" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_7.svg", label: "Бланки европротокола" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_9.svg", label: "Домкрат" },
      { src: "media/images/modelPage/outfit/pickup/outfit_pickup_10.svg", label: "Дорожные конусы" },
      { src: "media/images/modelPage/outfit/solaris_gray/outfit_solaris_gray_9.svg", label: "Крестовой ключ" },
      { src: "media/images/modelPage/outfit/solaris_gray/outfit_solaris_gray_11.svg", label: "Комплекс с нейросетью" },
      { src: "media/images/modelPage/outfit/solaris_gray/outfit_solaris_gray_12.svg", label: "Жезл регулировщика" },
    ],
  },
];

function buildVehicle(entry: FleetCatalogEntry): FleetVehicle {
  const content = pageContent[entry.id];
  if (!content) {
    throw new Error(`Нет pageContent для ${entry.id}`);
  }
  const file = previewFile[entry.id];
  return {
    id: entry.id,
    name: entry.name,
    service: entry.service ?? content.title,
    task: entry.task ?? stripHtml(content.missionHtml),
    thumbSrc: `./media/images/modelPage/slider/compress/${file}`,
    previewSrc: `./media/images/modelPage/slider/${file}`,
    previewVideoSrc: `./media/video/${previewVideo[entry.id]}`,
    outfit: entry.outfit,
    specs: entry.specs,
    href: `${entry.id}.html`,
  };
}

export const fleetVehicles: FleetVehicle[] = fleetCatalog.map(buildVehicle);

export function getFleetIndex(id: ModelId): number {
  const index = fleetCatalog.findIndex((entry) => entry.id === id);
  return index < 0 ? 0 : index;
}
