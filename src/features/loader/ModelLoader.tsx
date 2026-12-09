import { useState, type TransitionEvent } from "react";
import { LoaderBackdrop } from "./components/LoaderBackdrop";
import { LoaderEnterButton } from "./components/LoaderEnterButton";
import { LoaderFrame } from "./components/LoaderFrame";
import { LoaderHeader } from "./components/LoaderHeader";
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
    if (leaving || !ready) {
      return;
    }

    setLeaving(true);
    onEnter();
  };

  // Размонтирование после затухания освобождает GPU-ресурсы шейдера.
  const handleTransitionEnd = (event: TransitionEvent<HTMLElement>) => {
    if (leaving && event.target === event.currentTarget && event.propertyName === "opacity") {
      setHidden(true);
    }
  };

  return (
    <section
      className={leaving ? "model-loader model-loader--leaving" : "model-loader"}
      aria-label="Вход в 3D-сцену"
      onTransitionEnd={handleTransitionEnd}
    >
      <LoaderBackdrop active={!leaving} onReady={onBackdropReady} />
      <LoaderFrame>
        <LoaderHeader />
        <div className="model-loader__content">
          <div className="model-loader__intro">
            <h1 className="model-loader__title">{title}</h1>
            <p className="model-loader__description">
              Интерактивное 3D-пространство с AR-моделями, знакомящее с современным транспортом и цифровыми технологиями
            </p>
            <LoaderEnterButton ready={ready} onClick={handleEnter} />
          </div>
          <LoaderProgress percent={percent} ready={ready} />
        </div>
      </LoaderFrame>
    </section>
  );
}
