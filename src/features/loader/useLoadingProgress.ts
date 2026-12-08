import { useProgress } from "@react-three/drei";

export type LoadingProgress = {
  percent: number;
  ready: boolean;
};

export function useLoadingProgress(): LoadingProgress {
  const { active, progress } = useProgress();
  const percent = Math.max(0, Math.min(100, Math.round(progress)));
  return { percent, ready: !active && percent >= 100 };
}
