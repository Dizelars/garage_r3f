export function LoaderProgress({ percent, ready }: { percent: number; ready: boolean }) {
  return (
    <div className="model-loader__progress">
      <div className="model-loader__progress-meter">
        <p className="model-loader__status" role="status">
          {ready ? "Сцена готова" : "Загрузка сцены"}
        </p>
        <div
          className="model-loader__progress-track"
          role="progressbar"
          aria-label="Загрузка сцены"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="model-loader__progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
        </div>
      </div>
      <span className="model-loader__percent" aria-hidden="true">
        {percent}<span className="model-loader__percent-sign">%</span>
      </span>
    </div>
  );
}
