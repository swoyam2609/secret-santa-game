"use client";

import { useState } from "react";
import { rpc } from "@/lib/supabase";
import type { RoomState } from "@/lib/types";

export default function ClaimBoard({
  state,
  onChanged,
}: {
  state: RoomState;
  onChanged: () => void;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pool = state.pool ?? [];
  const mine = pool.find((g) => g.claimed_by_me);
  const claimedCount = pool.filter((g) => g.claimed).length;
  const claimedPlayers = state.players.filter((p) => p.claimed).length;

  async function claim(giftId: string) {
    setBusyId(giftId);
    setError(null);
    try {
      await rpc("claim_gift", { p_gift_id: giftId });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  async function finish() {
    setBusyId("finish");
    setError(null);
    try {
      await rpc("finish_game", { p_room_id: state.room.id });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      {mine ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-xs uppercase tracking-wider text-emerald-300/70">
            You are gifting
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-200">
            {mine.text}
          </p>
          <p className="mt-1 text-xs text-emerald-200/60">
            The owner stays secret until the reveal.
          </p>
        </div>
      ) : (
        <p className="text-sm text-zinc-400">
          Pick one gift to give. Each gift can only be claimed once.
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>
          {claimedCount}/{pool.length} gifts claimed
        </span>
        <span>
          {claimedPlayers}/{state.room.player_count} players claimed
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {pool.map((g) => {
          const disabled = g.is_mine || g.claimed || !!mine || busyId !== null;
          return (
            <div
              key={g.id}
              className={`rounded-xl border p-3 ${
                g.is_mine
                  ? "border-dashed border-zinc-700 bg-zinc-900/30"
                  : g.claimed
                    ? "border-zinc-800 bg-zinc-900/20 opacity-60"
                    : "border-zinc-700 bg-zinc-900/50"
              }`}
            >
              <p
                className={`text-sm ${
                  g.claimed && !g.claimed_by_me
                    ? "text-zinc-500 line-through"
                    : "text-zinc-200"
                }`}
              >
                {g.text}
              </p>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wide text-zinc-500">
                  {g.is_mine
                    ? "Yours"
                    : g.claimed_by_me
                      ? "You claimed this"
                      : g.claimed
                        ? "Taken"
                        : "Available"}
                </span>
                {!g.is_mine && !g.claimed && !mine && (
                  <button
                    onClick={() => claim(g.id)}
                    disabled={disabled}
                    className="rounded-lg bg-red-500 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-red-400 disabled:opacity-40"
                  >
                    {busyId === g.id ? "…" : "Claim"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {state.me?.is_host && (
        <button
          onClick={finish}
          disabled={busyId !== null}
          className="w-full rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-500 disabled:opacity-40"
        >
          {busyId === "finish" ? "Finishing…" : "Finish & reveal"}
        </button>
      )}
    </div>
  );
}
