import { useSyncExternalStore } from "react";
import {
  getSceneLoading,
  subscribeSceneLoading,
  type SceneLoadingState,
} from "shared/loading/sceneLoadingStore";

export function useLoadingProgress(): SceneLoadingState {
  return useSyncExternalStore(subscribeSceneLoading, getSceneLoading);
}
