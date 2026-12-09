export function LoaderProgress({ percent }: { percent: number }) {
  return (
    <div
      className="model-loader__progress"
      role="progressbar"
      aria-label="Загрузка сцены"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <span className="model-loader__percent">{percent}%</span>
      <div className="model-loader__progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
    </div>
  );
}
