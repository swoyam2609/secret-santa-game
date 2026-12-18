"use client";

import { useEffect, useMemo, useState } from "react";

const STEPS = [
  {
    icon: "🎄",
    title: "Make a room",
    body: "Create a room and share the 6-letter code. Up to 10 players can join.",
  },
  {
    icon: "📝",
    title: "Wishlists, in secret",
    body: "Everyone lists a few gift ideas. Nobody can see who wrote what.",
  },
  {
    icon: "🎁",
    title: "Claim a gift",
    body: "Pick one gift to give. Never your own, never twice — first come, first served.",
  },
  {
    icon: "✨",
    title: "The reveal",
    body: "When everyone has claimed, see who got what — and who wanted it.",
  },
];

const AUTO_MS = 3800;

export function HowToPlay({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0);
  const last = step === STEPS.length - 1;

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
      Array.from({ length: 30 }, (_, i) => {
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
      className="fixed inset-0 z-50 overflow-hidden bg-zinc-950"
    >
      {/* progress */}
      <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-zinc-900">
        <div
          key={step}
          className="h-full bg-gradient-to-r from-red-600 to-red-400"
          style={{ animation: `ss-progress ${AUTO_MS}ms linear both` }}
        />
      </div>

      {/* glow */}
      <div className="ss-glow pointer-events-none absolute left-1/2 top-1/3 h-[70vmax] w-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-600/10 blur-[120px]" />
      <div className="ss-glow pointer-events-none absolute left-1/2 top-1/3 h-[32vmax] w-[32vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500/10 blur-[80px]" />

      {/* snow */}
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

      {/* brand */}
      <div className="absolute left-5 top-5 z-10 flex items-center gap-2 text-sm font-semibold text-zinc-300">
        <span className="text-lg">🎅</span> Secret Santa
      </div>

      <button
        onClick={onDone}
        className="absolute right-5 top-5 z-10 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-xs font-medium text-zinc-400 backdrop-blur transition hover:border-zinc-600 hover:text-white"
      >
        Skip
      </button>

      {/* stage */}
      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <div
          key={step}
          className="flex max-w-md flex-col items-center text-center"
          style={{ animation: "ss-step 600ms cubic-bezier(.2,.7,.2,1) both" }}
        >
          <div className="relative mb-8">
            <div className="absolute inset-0 -m-8 rounded-full bg-red-500/15 blur-2xl" />
            <div className="ss-float relative flex h-28 w-28 items-center justify-center rounded-[2rem] border border-zinc-800 bg-gradient-to-b from-zinc-800/80 to-zinc-900/80 text-6xl shadow-2xl ring-1 ring-white/5">
              {STEPS[step].icon}
            </div>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-red-400">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {STEPS[step].title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">
            {STEPS[step].body}
          </p>
        </div>

        {/* controls */}
        <div className="absolute bottom-8 flex w-full max-w-md flex-col items-center gap-6 px-6">
          <div className="flex items-center gap-2">
            {STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                aria-label={`Step ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === step
                    ? "w-8 bg-red-500"
                    : "w-1.5 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => (last ? onDone() : setStep((s) => s + 1))}
            className="w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400"
          >
            {last ? "Let's play" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
