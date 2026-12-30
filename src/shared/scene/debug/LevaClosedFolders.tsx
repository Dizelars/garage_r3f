import { useControls } from "leva";

function ClosedFolder({ path }: { path: string }) {
  useControls(path, {}, { collapsed: true });
  return null;
}

/**
 * Родители dotted-путей иначе открываются,
 * даже если leaf уже с collapsed: true.
 */
export function LevaClosedFolders() {
  return (
    <>
      <ClosedFolder path="Гараж" />
      <ClosedFolder path="Гараж.Инструменты" />
      <ClosedFolder path="Гараж.Видеоэкран" />
      <ClosedFolder path="Камера" />
      <ClosedFolder path="Окружение" />
      <ClosedFolder path="Пол" />
      <ClosedFolder path="Постеры" />
      <ClosedFolder path="Фары" />
    </>
  );
}
