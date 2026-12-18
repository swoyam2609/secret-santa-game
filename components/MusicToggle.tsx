"use client";

import { useMusic } from "@/components/MusicProvider";

export function MusicToggle({ className = "" }: { className?: string }) {
  const { enabled, toggle } = useMusic();

  return (
    <button
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute music" : "Play music"}
      className={`flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100 ${className}`}
    >
      <span aria-hidden>{enabled ? "🔊" : "🔇"}</span>
      <span className="hidden sm:inline">{enabled ? "Music on" : "Music off"}</span>
    </button>
  );
}
