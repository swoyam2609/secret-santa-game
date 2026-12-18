"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Santa } from "@/components/Santa";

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

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        d="M5 13l4 4L19 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const STEPS = [
  {
    title: "Make a room",
    body: "Create a room and share the 6-letter code. Up to 10 players can join.",
    chips: ["ABC123", "10 players"],
  },
  {
    title: "Write your wishlist",
    body: "Everyone lists a few gift ideas. Nobody can see who wrote what.",
    chips: ["🔒 secret", "2–5 ideas"],
  },
  {
    title: "Gift it forward",
    body: "Give one gift for each idea on your list — pick a gift, then choose who receives it.",
    chips: ["🎁 gift", "→", "Bob"],
  },
  {
    title: "The big reveal",
    body: "See who gifted what to whom — and who actually wanted it.",
    chips: ["✨ reveal"],
  },
];

const AUTO_MS = 6500;

export function HowToPlay({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;
  const drag = useRef({ x: 0, y: 0, active: false });
  const prev = useCallback(() => setStep((s) => Math.max(s - 1, 0)), []);
  const next = useCallback(
    () => setStep((s) => Math.min(s + 1, STEPS.length - 1)),
    [],
  );

  useEffect(() => {
    if (last) return;
    const t = setTimeout(
      () => setStep((s) => Math.min(s + 1, STEPS.length - 1)),
      AUTO_MS,
    );
    return () => clearTimeout(t);
  }, [step, last]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDone();
      if (e.key === "ArrowRight")
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setStep((s) => Math.max(s - 1, 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  const flakes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const r = (n: number) => {
          const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
          return x - Math.floor(x);
        };
        return {
          left: r(1) * 100,
          size: 1.5 + r(2) * 3,
          dur: 8 + r(3) * 10,
          delay: -r(4) * 18,
          drift: (r(5) - 0.5) * 140,
          opacity: 0.2 + r(6) * 0.55,
        };
      }),
    [],
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="How to play"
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
      className="fixed inset-0 z-50 overflow-hidden bg-[#04100b]"
    >
      <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-zinc-900">
        <div
          key={step}
          className="h-full bg-gradient-to-r from-red-600 to-amber-400"
          style={{ animation: `ss-progress ${AUTO_MS}ms linear both` }}
        />
      </div>

      <div className="ss-glow pointer-events-none absolute left-1/2 top-1/3 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[120px]" />
      <div className="ss-glow pointer-events-none absolute left-1/2 top-1/3 h-[32vmax] w-[32vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/10 blur-[80px]" />

      {flakes.map((f, i) => (
        <span
          key={i}
          className="ss-snowflake pointer-events-none absolute top-0 rounded-full bg-white"
          style={
            {
              left: `${f.left}%`,
              width: `${f.size}px`,
              height: `${f.size}px`,
              animation: `ss-snow ${f.dur}s linear ${f.delay}s infinite`,
              "--drift": `${f.drift}px`,
              "--o": f.opacity,
            } as React.CSSProperties
          }
        />
      ))}

      <div className="absolute left-5 top-5 z-10 flex items-center gap-2 font-display text-lg text-amber-100">
        <span className="text-xl">🎅</span> Secret Santa
      </div>

      <button
        onClick={onDone}
        className="absolute right-5 top-5 z-10 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm font-medium text-zinc-300 backdrop-blur transition hover:border-amber-200/40 hover:text-amber-100"
      >
        Skip
      </button>

      <div className="relative flex h-full flex-col items-center justify-center px-5 py-16">
        <div className="grid w-full max-w-5xl items-center gap-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)] sm:gap-8">
          <div className="mx-auto h-40 w-32 sm:h-72 sm:w-56">
            <Santa />
          </div>

          <div className="rounded-2xl bg-gradient-to-b from-amber-800 to-amber-950 p-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]">
            <div
              key={step}
              className="relative overflow-hidden rounded-xl bg-[#0d2a1e] p-6 sm:p-9"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,.07),transparent_55%)]" />
              <p className="font-chalk text-base text-amber-200/60 sm:text-lg">
                Santa says · lesson {step + 1} of {STEPS.length}
              </p>
              <h2 className="mt-1 font-chalk text-4xl leading-tight text-amber-50 sm:text-5xl">
                {STEPS[step].title}
              </h2>
              <p
                className="mt-3 font-chalk text-xl leading-snug text-amber-100/80 sm:text-2xl"
                style={{ animation: "chalk-write 1.2s steps(26) both" }}
              >
                {STEPS[step].body}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {STEPS[step].chips.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg border border-dashed border-amber-100/25 px-3 py-1.5 font-chalk text-base text-amber-100/70 sm:text-lg"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div className="mx-auto mt-1.5 h-2 w-24 rounded bg-amber-700/60" />
          </div>
        </div>

        <div className="mt-8 flex w-full max-w-md flex-col items-center gap-5">
          <div className="flex items-center gap-2">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                aria-label={`Lesson ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === step
                    ? "w-8 bg-amber-400"
                    : "w-1.5 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>
          <div className="flex w-full items-center justify-between gap-3">
            <button
              onClick={prev}
              disabled={step === 0}
              aria-label="Previous lesson"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100 disabled:opacity-25"
            >
              <Chevron dir="left" />
            </button>

            {last ? (
              <button
                onClick={onDone}
                className="rounded-xl bg-gradient-to-b from-red-500 to-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(239,68,68,.9)] transition hover:from-red-400 hover:to-red-500"
              >
                Let&apos;s play
              </button>
            ) : (
              <span className="font-serif text-[10px] uppercase tracking-[0.24em] text-zinc-500">
                Swipe to move
              </span>
            )}

            <button
              onClick={last ? onDone : next}
              aria-label={last ? "Start playing" : "Next lesson"}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100"
            >
              {last ? <Check /> : <Chevron dir="right" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
