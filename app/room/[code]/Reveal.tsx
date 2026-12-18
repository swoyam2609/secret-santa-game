"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Character } from "@/components/Characters";
import type { RoomState } from "@/lib/types";

const SWIPE_MIN = 48;

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d="M4 6h16M4 12h16M4 18h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Reveal({ state }: { state: RoomState }) {
  const rows = useMemo(() => state.reveal ?? [], [state.reveal]);
  const players = state.players;
  const [step, setStep] = useState(0);
  const [showTable, setShowTable] = useState(false);
  const drag = useRef({ x: 0, y: 0, active: false });

  const cards = useMemo(
    () =>
      players.map((p, i) => ({
        player: p,
        index: i,
        wanted: rows.filter((r) => r.owner_id === p.id).map((r) => r.gift),
        gave: rows
          .filter((r) => r.claimer_id === p.id)
          .map((r) => ({
            gift: r.gift,
            to: r.recipient ?? "—",
            toIndex: players.findIndex((q) => q.id === r.recipient_id),
          })),
      })),
    [players, rows],
  );

  const current = cards[Math.min(step, cards.length - 1)];
  const last = step >= cards.length - 1;

  const prev = useCallback(() => setStep((s) => Math.max(0, s - 1)), []);
  const next = useCallback(
    () => setStep((s) => Math.min(cards.length - 1, s + 1)),
    [cards.length],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (showTable) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, showTable]);

  if (showTable) {
    return (
      <div className="paper-frame h-full">
        <div className="paper flex h-full flex-col">
          <div className="flex shrink-0 items-baseline justify-between gap-3">
            <p className="font-display text-3xl leading-none text-[#3b2a1c]">
              The big reveal
            </p>
            <button
              onClick={() => setShowTable(false)}
              className="font-serif text-[11px] uppercase tracking-[0.18em] text-[#8a6a44] underline decoration-dotted"
            >
              Back to characters
            </button>
          </div>

          <div className="scroll-area mt-4 min-h-0 flex-1 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="sticky top-0 bg-[#f7efdd]">
                <tr className="border-b border-[#8a6a44]/40 font-serif text-[11px] uppercase tracking-[0.18em] text-[#8a6a44]">
                  <th className="py-2 pr-3 font-medium">Gift</th>
                  <th className="py-2 pr-3 font-medium">Wanted by</th>
                  <th className="py-2 pr-3 font-medium">Gifted by</th>
                  <th className="py-2 font-medium">To</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.gift_id}
                    className="border-b border-dashed border-[#8a6a44]/20 font-chalk text-2xl text-[#3b2a1c]"
                  >
                    <td className="py-2 pr-3">{r.gift}</td>
                    <td className="py-2 pr-3">{r.owner}</td>
                    <td className="py-2 pr-3">
                      {r.claimer ?? (
                        <span className="text-[#8a6a44]/60">nobody</span>
                      )}
                    </td>
                    <td className="py-2">
                      {r.recipient ?? (
                        <span className="text-[#8a6a44]/60">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="paper-frame h-full">
      <div className="paper flex h-full flex-col">
        <div className="flex shrink-0 items-baseline justify-between gap-3">
          <p className="font-display text-3xl leading-none text-[#3b2a1c]">
            The big reveal
          </p>
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-sm text-[#8a6a44]">
              {step + 1} / {cards.length}
            </span>
            <button
              onClick={() => setShowTable(true)}
              className="font-serif text-[11px] uppercase tracking-[0.18em] text-[#8a6a44] underline decoration-dotted"
            >
              Full list
            </button>
          </div>
        </div>

        {current && (
          <div
            key={current.player.id}
            onPointerDown={(e) => {
              drag.current = { x: e.clientX, y: e.clientY, active: true };
            }}
            onPointerUp={(e) => {
              if (!drag.current.active) return;
              const dx = e.clientX - drag.current.x;
              const dy = e.clientY - drag.current.y;
              drag.current.active = false;
              if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
              if (dx < 0) next();
              else prev();
            }}
            onPointerCancel={() => {
              drag.current.active = false;
            }}
            style={{ touchAction: "pan-y" }}
            className="flex min-h-0 flex-1 cursor-grab flex-col justify-center py-4 active:cursor-grabbing"
          >
            <div className="grid gap-6 sm:grid-cols-[190px_1fr] sm:items-center">
              <div className="flex flex-col items-center">
                <Character
                  index={current.index}
                  className="h-36 w-36 drop-shadow-[0_14px_24px_rgba(59,42,28,0.28)] sm:h-44 sm:w-44"
                />
                <p className="mt-2 font-chalk text-4xl leading-none text-[#3b2a1c]">
                  {current.player.name}
                </p>
                {current.player.id === state.me?.id && (
                  <p className="mt-1 font-serif text-[10px] uppercase tracking-[0.2em] text-[#8a6a44]">
                    that&apos;s you
                  </p>
                )}
              </div>

              <div className="min-w-0 space-y-5">
                <div>
                  <p className="font-serif text-[11px] uppercase tracking-[0.22em] text-[#8a6a44]">
                    Wanted
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {current.wanted.map((g) => (
                      <li
                        key={g}
                        className="rounded-md border border-[#8a6a44]/30 bg-[#f7f2e7]/70 px-3 py-1.5 font-chalk text-2xl leading-none text-[#3b2a1c]"
                      >
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="font-serif text-[11px] uppercase tracking-[0.22em] text-[#8a6a44]">
                    Gave
                  </p>
                  {current.gave.length === 0 ? (
                    <p className="mt-2 font-chalk text-2xl text-[#8a6a44]/70">
                      nothing yet
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {current.gave.map((c) => (
                        <li
                          key={c.gift}
                          className="flex items-center gap-3 rounded-md border border-dashed border-[#8a6a44]/30 px-3 py-2"
                        >
                          <span className="min-w-0 flex-1 truncate font-chalk text-2xl leading-none text-[#3b2a1c]">
                            {c.gift}
                          </span>
                          <span className="text-lg text-[#8a6a44]">→</span>
                          <Character
                            index={c.toIndex}
                            className="h-10 w-10 shrink-0"
                          />
                          <span className="font-chalk text-2xl leading-none text-[#3b2a1c]">
                            {c.to}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-2 flex shrink-0 items-center justify-between gap-3">
          <button
            onClick={prev}
            disabled={step === 0}
            aria-label="Previous player"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8a6a44]/40 text-[#5a3d22] transition hover:bg-[#8a6a44]/10 disabled:opacity-25"
          >
            <Chevron dir="left" />
          </button>

          <div className="flex items-center gap-1.5">
            {cards.map((c, i) => (
              <button
                key={c.player.id}
                onClick={() => setStep(i)}
                aria-label={`Show ${c.player.name}`}
                aria-current={i === step}
                className={`h-2 rounded-full transition-all ${
                  i === step
                    ? "w-7 bg-[#c0261f]"
                    : "w-2 bg-[#8a6a44]/35 hover:bg-[#8a6a44]/60"
                }`}
              />
            ))}
          </div>

          {last ? (
            <button
              onClick={() => setShowTable(true)}
              aria-label="Show the full list"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8a6a44]/40 text-[#5a3d22] transition hover:bg-[#8a6a44]/10"
            >
              <ListIcon />
            </button>
          ) : (
            <button
              onClick={next}
              aria-label="Next player"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#8a6a44]/40 text-[#5a3d22] transition hover:bg-[#8a6a44]/10"
            >
              <Chevron dir="right" />
            </button>
          )}
        </div>

        <p className="mt-2 shrink-0 text-center font-serif text-[9px] uppercase tracking-[0.22em] text-[#8a6a44]/60">
          Swipe to move
        </p>
      </div>
    </div>
  );
}
