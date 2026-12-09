import { useState, type TransitionEvent } from "react";
import { LoaderBackdrop } from "./components/LoaderBackdrop";
import { LoaderEnterButton } from "./components/LoaderEnterButton";
import { LoaderProgress } from "./components/LoaderProgress";
import { useLoadingProgress } from "./useLoadingProgress";

export function ModelLoader({
  title,
  onBackdropReady,
  onEnter,
}: {
  title: string;
  /** Срабатывает, когда шейдерный фон поднялся, — сигнал начинать загрузку тяжёлой сцены. */
  onBackdropReady: () => void;
  onEnter: () => void;
}) {
  const { percent, ready } = useLoadingProgress();
  const [leaving, setLeaving] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) {
    return null;
  }

  const handleEnter = () => {
    setLeaving(true);
    onEnter();
  };

  // Размонтирование после затухания освобождает GPU-ресурсы шейдера.
  const handleTransitionEnd = (event: TransitionEvent<HTMLElement>) => {
    if (leaving && event.target === event.currentTarget) {
      setHidden(true);
    }
  };

  return (
    <section
      className={leaving ? "model-loader model-loader--leaving" : "model-loader"}
      aria-busy={!ready}
      onTransitionEnd={handleTransitionEnd}
    >
      <LoaderBackdrop onReady={onBackdropReady} />
      <div className="model-loader__panel">
        <h1 className="model-loader__title">{title}</h1>
        <LoaderEnterButton ready={ready} onClick={handleEnter} />
      </div>
      <LoaderProgress percent={percent} />
    </section>
  );
}
