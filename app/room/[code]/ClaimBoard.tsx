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
  const mine = state.me?.claims ?? [];
  const total = state.room.gifts_per_person;
  const remaining = total - mine.length;
  const selectedGift = pool.find((g) => g.id === giftId) ?? null;
  const others = state.players.filter((p) => p.id !== state.me?.id);
  const recipient = others.find((p) => p.id === recipientId) ?? null;
  const claimedCount = pool.filter((g) => g.claimed).length;
  const needed = state.room.player_count * total;
  const donePlayers = state.players.filter((p) => p.claimed).length;

  async function claim() {
    if (!giftId || !recipientId || busy) return;
    setBusy(true);
    setError(null);
    try {
      await rpc("claim_gift", {
        p_gift_id: giftId,
        p_recipient_player_id: recipientId,
      });
      setGiftId(null);
      setRecipientId(null);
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
    <div className="paper-frame">
      <div className="paper">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl leading-none text-[#3b2a1c]">
              Gift it forward
            </p>
            <p className="mt-1 font-chalk text-lg text-[#8a6a44]">
              {remaining > 0
                ? `You have ${remaining} of ${total} gifts left to give.`
                : `All ${total} gifts given. Waiting for everyone.`}
            </p>
          </div>
          <div className="paper-stamp">
            🎁
            <br />
            {mine.length}/{total}
          </div>
        </div>

        {mine.length > 0 && (
          <ul className="mt-3 space-y-1">
            {mine.map((c) => (
              <li
                key={c.gift_id}
                className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#8a6a44]/30 pb-1 font-chalk text-lg text-[#3b2a1c]"
              >
                <span>{c.gift}</span>
                <span className="text-[#8a6a44]">→ {c.recipient}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 flex items-center justify-between font-chalk text-sm text-[#8a6a44]">
          <span>
            {claimedCount}/{needed} gifts given
          </span>
          <span>
            {donePlayers}/{state.room.player_count} players done
          </span>
        </div>

        {remaining > 0 && (
          <>
            <p className="mt-3 font-chalk text-base text-[#8a6a44]">
              Pick a gift, then choose who receives it.
            </p>

            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {pool.map((g) => {
                const selectable = !g.is_mine && !g.claimed && remaining > 0;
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
                    className={`rounded-lg border px-3 py-2 text-left transition ${
                      g.is_mine
                        ? "cursor-default border-dashed border-[#8a6a44]/40 bg-[#8a6a44]/5"
                        : g.claimed
                          ? "cursor-default border-[#8a6a44]/20 bg-[#8a6a44]/5 opacity-60"
                          : selected
                            ? "border-[#b91c1c] bg-[#b91c1c]/10"
                            : "border-[#8a6a44]/30 hover:border-[#8a6a44]/60"
                    }`}
                  >
                    <span
                      className={`block font-chalk text-lg leading-tight ${
                        g.claimed && !g.claimed_by_me
                          ? "text-[#8a6a44]/60 line-through"
                          : "text-[#3b2a1c]"
                      }`}
                    >
                      {g.text}
                    </span>
                    <span className="mt-0.5 block font-serif text-[9px] uppercase tracking-[0.18em] text-[#8a6a44]">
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

            {selectedGift && (
              <div className="mt-3 rounded-lg border border-dashed border-[#8a6a44]/40 p-3">
                <p className="font-serif text-[9px] uppercase tracking-[0.2em] text-[#8a6a44]">
                  Give it to
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {others.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setRecipientId(p.id)}
                      className={`rounded-full border px-3 py-1 font-chalk text-lg transition ${
                        recipientId === p.id
                          ? "border-[#b91c1c] bg-[#b91c1c]/10 text-[#b91c1c]"
                          : "border-[#8a6a44]/40 text-[#3b2a1c] hover:border-[#8a6a44]"
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
                <button
                  onClick={claim}
                  disabled={!recipientId || busy}
                  className="seal-btn mt-3"
                >
                  {busy
                    ? "Giving…"
                    : recipient
                      ? `Gift ${selectedGift.text} to ${recipient.name}`
                      : "Choose a recipient"}
                </button>
              </div>
            )}
          </>
        )}

        {error && (
          <p className="mt-3 font-chalk text-sm text-[#b91c1c]">{error}</p>
        )}

        {state.me?.is_host && (
          <button
            onClick={finish}
            disabled={busy}
            className="mt-4 w-full rounded-lg border border-dashed border-[#8a6a44]/50 px-4 py-2.5 font-chalk text-lg text-[#3b2a1c] transition hover:bg-[#8a6a44]/10 disabled:opacity-40"
          >
            {busy ? "Finishing…" : "Finish & reveal"}
          </button>
        )}
      </div>
    </div>
  );
}
