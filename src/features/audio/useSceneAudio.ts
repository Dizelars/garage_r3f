import { useCallback, useEffect, useRef, useState } from "react";

const audioSrc = "audio/audio.mp3";

export function useSceneAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(audioSrc);
    audio.loop = true;
    audio.preload = "auto";
    audioRef.current = audio;

    const sync = () => {
      setPlaying(!audio.paused);
    };
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    audio.addEventListener("ended", sync);

    return () => {
      audio.pause();
      audio.removeEventListener("play", sync);
      audio.removeEventListener("pause", sync);
      audio.removeEventListener("ended", sync);
      audioRef.current = null;
    };
  }, []);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    void audio.play().catch(() => {
      setPlaying(false);
    });
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    if (audio.paused) {
      void audio.play().catch(() => {
        setPlaying(false);
      });
      return;
    }
    audio.pause();
  }, []);

  return { playing, start, toggle };
}
