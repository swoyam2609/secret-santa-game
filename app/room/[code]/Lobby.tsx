"use client";

import { useState } from "react";
import { rpc } from "@/lib/supabase";
import type { RoomState } from "@/lib/types";

export default function Lobby({
  state,
  onChanged,
}: {
  state: RoomState;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      await rpc("start_game", { p_room_id: state.room.id });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const isHost = state.me?.is_host ?? false;
  const canStart = isHost && state.room.player_count >= 2;

  return (
    <div className="space-y-4">
      <div className="grid gap-2 sm:grid-cols-2">
        {state.players.map((p) => (
          <div
            key={p.id}
            className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-800 text-sm font-semibold text-zinc-300">
              {p.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="text-sm">{p.name}</span>
            {p.is_host && (
              <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-300">
                Host
              </span>
            )}
            {state.me?.id === p.id && (
              <span className="text-[10px] uppercase tracking-wide text-zinc-500">
                you
              </span>
            )}
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {isHost ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-sm text-zinc-400">
            {state.room.player_count < 2
              ? "Share the room code — you need at least 2 players."
              : `Ready when you are. ${state.room.player_count} players in.`}
          </p>
          <button
            onClick={start}
            disabled={!canStart || busy}
            className="mt-3 w-full rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? "Starting…" : "Start game"}
          </button>
        </div>
      ) : (
        <p className="text-sm text-zinc-500">Waiting for the host to start…</p>
      )}
    </div>
  );
}
