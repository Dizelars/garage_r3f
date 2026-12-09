import { useEffect } from "react";
import { useProgress } from "@react-three/drei";
import { setSceneLoading } from "shared/loading/sceneLoadingStore";

/** Передаёт прогресс загрузки three.js в UI, который живёт вне чанка сцены. */
export function SceneLoadingReporter() {
  const { active, progress } = useProgress();

  useEffect(() => {
    const percent = Math.max(0, Math.min(100, Math.round(progress)));
    setSceneLoading({ percent, ready: !active && percent >= 100 });
  }, [active, progress]);

  return null;
}
