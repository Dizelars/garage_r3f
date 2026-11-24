import garageState from "theatre/garage.theatre-project-state.json";

type TheatreKeyframe = {
  position: number;
};

type TheatreTrack = {
  keyframes: TheatreKeyframe[];
};

type TheatreObjectTracks = {
  trackData: Record<string, TheatreTrack>;
};

type TheatreSheetState = {
  sequence?: {
    tracksByObject?: Record<string, TheatreObjectTracks>;
  };
};

export type TheatreProjectState = {
  sheetsById: Record<string, TheatreSheetState>;
};

export const garageProjectState: TheatreProjectState = garageState;

// Длина sequence в студии обычно больше реального сценария,
// поэтому конец интро — последний ключ, а не sequence.length.
export function getLastKeyframePosition(state: TheatreProjectState, sheetName: string): number {
  const tracksByObject = state.sheetsById[sheetName]?.sequence?.tracksByObject ?? {};
  let last = 0;
  Object.values(tracksByObject).forEach((objectTracks) => {
    Object.values(objectTracks.trackData).forEach((track) => {
      track.keyframes.forEach((keyframe) => {
        last = Math.max(last, keyframe.position);
      });
    });
  });
  return last;
}
