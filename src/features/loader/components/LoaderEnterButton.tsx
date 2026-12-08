export function LoaderEnterButton({ ready, onClick }: { ready: boolean; onClick: () => void }) {
  return (
    <button type="button" className="model-loader__enter" disabled={!ready} onClick={onClick}>
      {ready ? "В гараж" : "Загрузка…"}
    </button>
  );
}
