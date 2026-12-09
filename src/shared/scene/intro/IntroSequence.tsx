import { useEffect, useRef } from "react";
import { useCurrentSheet } from "@theatre/r3f";
import { sceneControls } from "../camera/sceneControls";
import { playIntro } from "./introPlayback";

export function IntroSequence({ playing, onEnd }: { playing: boolean; onEnd: () => void }) {
  const sheet = useCurrentSheet();
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    if (!playing || !sheet) {
      return;
    }
    let cancelled = false;
    const finish = () => {
      if (cancelled) {
        return;
      }
      // Финальный кадр интро становится «домом» для releaseCamera().
      sceneControls.current?.saveState();
      onEndRef.current();
    };
    playIntro(sheet).then(finish, (error: unknown) => {
      console.error(error);
      finish();
    });
    return () => {
      cancelled = true;
      sheet.sequence.pause();
    };
  }, [playing, sheet]);

  return null;
}
