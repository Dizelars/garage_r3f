import { useState, type TransitionEvent } from "react";
import { LoaderBackdrop } from "./components/LoaderBackdrop";
import { LoaderEnterButton } from "./components/LoaderEnterButton";
import { LoaderProgress } from "./components/LoaderProgress";
import { useLoadingProgress } from "./useLoadingProgress";

export function ModelLoader({ title, onEnter }: { title: string; onEnter: () => void }) {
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

  // Unmounting after the fade frees the shader's GPU resources.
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
      <LoaderBackdrop />
      <div className="model-loader__panel">
        <h1 className="model-loader__title">{title}</h1>
        <LoaderEnterButton ready={ready} onClick={handleEnter} />
      </div>
      <LoaderProgress percent={percent} />
    </section>
  );
}
