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
  const [giftId, setGiftId] = useState<string | null>(null);
  const [recipientId, setRecipientId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pool = state.pool ?? [];
  const mine = state.me?.claim ?? null;
  const selectedGift = pool.find((g) => g.id === giftId) ?? null;
  const others = state.players.filter((p) => p.id !== state.me?.id);
  const recipient = others.find((p) => p.id === recipientId) ?? null;
  const claimedCount = pool.filter((g) => g.claimed).length;
  const claimedPlayers = state.players.filter((p) => p.claimed).length;

  async function claim() {
    if (!giftId || !recipientId || busy) return;
    setBusy(true);
    setError(null);
    try {
      await rpc("claim_gift", {
        p_gift_id: giftId,
        p_recipient_player_id: recipientId,
      });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function finish() {
    setBusy(true);
    setError(null);
    try {
      await rpc("finish_game", { p_room_id: state.room.id });
      onChanged();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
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
            {mine.gift}
          </p>
          <p className="mt-1 text-sm text-emerald-200/70">
            to {mine.recipient}
          </p>
          <p className="mt-1 text-xs text-emerald-200/60">
            The wishlist owner stays secret until the reveal.
          </p>
        </div>
      ) : (
        <p className="text-sm text-zinc-400">
          Pick a gift, then choose who receives it. Each gift can only be given
          once.
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>
          {claimedCount}/{pool.length} gifts given
        </span>
        <span>
          {claimedPlayers}/{state.room.player_count} players chose
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {pool.map((g) => {
          const selectable = !g.is_mine && !g.claimed && !mine;
          const selected = giftId === g.id;
          return (
            <button
              key={g.id}
              type="button"
              disabled={!selectable || busy}
              onClick={() => {
                setGiftId(g.id);
                setError(null);
              }}
              className={`rounded-xl border p-3 text-left transition ${
                g.is_mine
                  ? "cursor-default border-dashed border-zinc-700 bg-zinc-900/30"
                  : g.claimed
                    ? "cursor-default border-zinc-800 bg-zinc-900/20 opacity-60"
                    : selected
                      ? "border-red-500 bg-red-500/10 ring-1 ring-red-500/40"
                      : "border-zinc-700 bg-zinc-900/50 hover:border-zinc-500"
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
              <span className="mt-2 block text-[10px] uppercase tracking-wide text-zinc-500">
                {g.is_mine
                  ? "Yours"
                  : g.claimed
                    ? "Taken"
                    : selected
                      ? "Selected"
                      : "Available"}
              </span>
            </button>
          );
        })}
      </div>

      {!mine && selectedGift && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <p className="text-xs uppercase tracking-wider text-zinc-500">
            Give it to
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setRecipientId(p.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${
                  recipientId === p.id
                    ? "border-red-500 bg-red-500/10 text-white"
                    : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-semibold uppercase text-zinc-300">
                  {p.name.slice(0, 1)}
                </span>
                {p.name}
              </button>
            ))}
          </div>
          <button
            onClick={claim}
            disabled={!recipientId || busy}
            className="mt-4 w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy
              ? "Giving…"
              : recipient
                ? `Gift ${selectedGift.text} to ${recipient.name}`
                : "Choose a recipient"}
          </button>
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      {state.me?.is_host && (
        <button
          onClick={finish}
          disabled={busy}
          className="w-full rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-500 disabled:opacity-40"
        >
          {busy ? "Finishing…" : "Finish & reveal"}
        </button>
      )}
    </div>
  );
}
