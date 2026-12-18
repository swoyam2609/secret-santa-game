"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";
import { ChristmasMusic } from "@/lib/music";

const KEY = "ss_music";

const subscribe = (cb: () => void) => {
  window.addEventListener("ss-music", cb);
  return () => window.removeEventListener("ss-music", cb);
};

type MusicApi = { enabled: boolean; toggle: () => void };

const MusicContext = createContext<MusicApi>({
  enabled: true,
  toggle: () => {},
});

export function useMusic() {
  return useContext(MusicContext);
}

/**
 * One music engine for the whole app, mounted in the root layout so the loop
 * keeps playing across client-side navigation (home → room → reveal).
 *
 * Browsers block audio until a user gesture, so the engine arms itself on the
 * first pointer/key/touch event and retries on later gestures until the
 * AudioContext is actually running.
 */
export function MusicProvider({ children }: { children: React.ReactNode }) {
  const enabled = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) !== "0",
    () => true,
  );
  const music = useRef<ChristmasMusic | null>(null);

  const start = useCallback(() => {
    music.current ??= new ChristmasMusic();
    void music.current.start();
  }, []);

  useEffect(() => {
    if (!enabled) {
      music.current?.stop();
      return;
    }
    const onGesture = () => {
      if (music.current?.playing) return;
      start();
    };
    window.addEventListener("pointerdown", onGesture, true);
    window.addEventListener("keydown", onGesture, true);
    window.addEventListener("touchstart", onGesture, true);
    return () => {
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
      window.removeEventListener("touchstart", onGesture, true);
    };
  }, [enabled, start]);

  useEffect(
    () => () => {
      music.current?.stop();
      music.current = null;
    },
    [],
  );

  const toggle = useCallback(() => {
    const next = !enabled;
    localStorage.setItem(KEY, next ? "1" : "0");
    window.dispatchEvent(new Event("ss-music"));
    if (next) start();
    else music.current?.stop();
  }, [enabled, start]);

  return (
    <MusicContext.Provider value={{ enabled, toggle }}>
      {children}
    </MusicContext.Provider>
  );
}
