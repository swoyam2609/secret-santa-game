"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { ChristmasMusic } from "@/lib/music";

const KEY = "ss_music";

const subscribe = (cb: () => void) => {
  window.addEventListener("ss-music", cb);
  return () => window.removeEventListener("ss-music", cb);
};

export function MusicToggle() {
  const enabled = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(KEY) !== "0",
    () => false,
  );
  const music = useRef<ChristmasMusic | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const start = () => {
      music.current ??= new ChristmasMusic();
      void music.current.start();
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, [enabled]);

  useEffect(() => () => music.current?.stop(), []);

  function toggle() {
    const next = !enabled;
    localStorage.setItem(KEY, next ? "1" : "0");
    window.dispatchEvent(new Event("ss-music"));
    if (next) {
      music.current ??= new ChristmasMusic();
      void music.current.start();
    } else {
      music.current?.stop();
    }
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute music" : "Play music"}
      className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100"
    >
      <span aria-hidden>{enabled ? "🔊" : "🔇"}</span>
      <span className="hidden sm:inline">{enabled ? "Music on" : "Music off"}</span>
    </button>
  );
}
