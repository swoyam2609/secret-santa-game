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
    <div className="paper-frame">
      <div className="paper">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl leading-none text-[#3b2a1c]">
              Who&apos;s coming
            </p>
            <p className="mt-1 font-chalk text-lg text-[#8a6a44]">
              {state.room.player_count} of 10 seats taken
            </p>
          </div>
          <div className="paper-stamp">
            🎄
            <br />
            {state.room.player_count}/10
          </div>
        </div>

        <ul className="mt-3 space-y-1">
          {state.players.map((p) => (
            <li
              key={p.id}
              className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#8a6a44]/30 pb-1 font-chalk text-lg text-[#3b2a1c]"
            >
              <span>
                {p.name}
                {state.me?.id === p.id && (
                  <span className="ml-2 font-serif text-[9px] uppercase tracking-[0.18em] text-[#8a6a44]">
                    you
                  </span>
                )}
              </span>
              {p.is_host && (
                <span className="font-serif text-[9px] uppercase tracking-[0.18em] text-[#b91c1c]">
                  host
                </span>
              )}
            </li>
          ))}
        </ul>

        {error && (
          <p className="mt-3 font-chalk text-sm text-[#b91c1c]">{error}</p>
        )}

        {isHost ? (
          <>
            <p className="mt-3 font-chalk text-base text-[#8a6a44]">
              {state.room.player_count < 2
                ? "Share the room code — you need at least 2 players."
                : `Ready when you are. ${state.room.player_count} players in.`}
            </p>
            <button
              onClick={start}
              disabled={!canStart || busy}
              className="seal-btn mt-3"
            >
              {busy ? "Starting…" : "Start the game 🎅"}
            </button>
          </>
        ) : (
          <p className="mt-3 font-chalk text-base text-[#8a6a44]">
            Waiting for the host to start…
          </p>
        )}
      </div>
    </div>
  );
}
