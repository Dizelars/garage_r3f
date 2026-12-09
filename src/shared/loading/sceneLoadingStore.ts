export type SceneLoadingState = {
  percent: number;
  ready: boolean;
};

type Listener = () => void;

// Намеренно без зависимостей: лоадер читает его ещё до того, как начнёт качаться чанк сцены (three, drei).
let state: SceneLoadingState = { percent: 0, ready: false };
const listeners = new Set<Listener>();

export function getSceneLoading(): SceneLoadingState {
  return state;
}

export function setSceneLoading(next: SceneLoadingState): void {
  if (next.percent === state.percent && next.ready === state.ready) {
    return;
  }
  state = next;
  listeners.forEach((listener) => {
    listener();
  });
}

export function subscribeSceneLoading(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
