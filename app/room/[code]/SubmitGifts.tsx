"use client";

import { useState } from "react";
import { rpc } from "@/lib/supabase";
import type { RoomState } from "@/lib/types";

export default function SubmitGifts({
  state,
  onChanged,
}: {
  state: RoomState;
  onChanged: () => void;
}) {
  const count = state.room.gifts_per_person;
  const [texts, setTexts] = useState<string[]>(() =>
    Array.from({ length: count }, () => ""),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitted = state.me?.submitted ?? false;
  const done = state.players.filter((p) => p.submitted).length;

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await rpc("submit_gifts", {
        p_room_id: state.room.id,
        p_texts: texts,
      });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-sm font-medium text-emerald-300">
            Your wishlist is in 🎁
          </p>
          <p className="mt-1 text-xs text-emerald-200/70">
            Waiting for everyone else.
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400">Wishlists submitted</span>
            <span className="font-mono text-zinc-200">
              {done}/{state.room.player_count}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{
                width: `${(done / state.room.player_count) * 100}%`,
              }}
            />
          </div>
          <ul className="mt-4 space-y-2">
            {state.players.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-zinc-300">
                  {p.name}
                  {state.me?.id === p.id ? " (you)" : ""}
                </span>
                <span
                  className={p.submitted ? "text-emerald-400" : "text-zinc-600"}
                >
                  {p.submitted ? "✓" : "…"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-frame">
      <div className="paper">
        <p className="font-display text-2xl leading-none text-[#3b2a1c]">
          My wishlist
        </p>
        <p className="mt-1 font-chalk text-lg leading-snug text-[#8a6a44]">
          List {count} things you would love. Nobody will know who wrote what.
        </p>

        <div className="mt-2">
          {texts.map((t, i) => (
            <div key={i}>
              <label className="ink-label">Idea {i + 1}</label>
              <input
                value={t}
                maxLength={80}
                onChange={(e) =>
                  setTexts((prev) =>
                    prev.map((v, idx) => (idx === i ? e.target.value : v)),
                  )
                }
                placeholder={`Gift idea ${i + 1}`}
                className="ink-input"
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-3 font-chalk text-sm text-[#b91c1c]">{error}</p>
        )}

        <button
          onClick={submit}
          disabled={busy || texts.some((t) => !t.trim())}
          className="seal-btn mt-5"
        >
          {busy ? "Sealing…" : "Seal my list 🕯"}
        </button>
      </div>
    </div>
  );
}
