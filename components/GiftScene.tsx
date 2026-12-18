"use client";

import { useEffect, useRef } from "react";

function GiftBox({
  size,
  from,
  to,
}: {
  size: number;
  from: string;
  to: string;
}) {
  const half = size / 2;
  const bg = `linear-gradient(145deg, ${from}, ${to})`;
  const faces = [
    { transform: `translateZ(${half}px)` },
    { transform: `rotateY(180deg) translateZ(${half}px)` },
    { transform: `rotateY(90deg) translateZ(${half}px)` },
    { transform: `rotateY(-90deg) translateZ(${half}px)` },
    { transform: `rotateX(90deg) translateZ(${half}px)` },
    { transform: `rotateX(-90deg) translateZ(${half}px)`, bg: "#4a1010" },
  ];

  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        transformStyle: "preserve-3d",
      }}
    >
      {faces.map((f, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            inset: 0,
            transform: f.transform,
            background: f.bg ?? bg,
            boxShadow: "inset 0 0 40px rgba(0,0,0,.35)",
          }}
        >
          {i < 5 && (
            <>
              <span className="absolute inset-y-0 left-1/2 w-[16%] -translate-x-1/2 bg-gradient-to-b from-amber-200 via-amber-300 to-amber-500" />
              <span className="absolute inset-x-0 top-1/2 h-[16%] -translate-y-1/2 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500" />
            </>
          )}
          {i === 4 && (
            <>
              <span className="absolute left-1/2 top-1/2 h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300 shadow-[0_0_24px_rgba(251,191,36,.7)]" />
              <span className="absolute left-1/2 top-1/2 h-[18%] w-[30%] -translate-x-[88%] -translate-y-1/2 -rotate-[24deg] rounded-full bg-amber-200/90" />
              <span className="absolute left-1/2 top-1/2 h-[18%] w-[30%] -translate-x-[12%] -translate-y-1/2 rotate-[24deg] rounded-full bg-amber-200/90" />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export function GiftScene() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--px", `${x * 16}px`);
      el.style.setProperty("--py", `${y * 16}px`);
    };

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className="relative mx-auto flex h-[360px] w-full max-w-[520px] items-center justify-center [perspective:1200px] sm:h-[440px]"
    >
      <div className="absolute h-72 w-72 rounded-full bg-red-500/20 blur-[90px]" />

      {/* tree */}
      <div
        className="absolute bottom-2 left-1/2 opacity-70"
        style={{
          transform:
            "translateX(-50%) translate(var(--px, 0px), var(--py, 0px))",
        }}
      >
        <div className="relative h-40 w-40">
          <div className="absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 border-x-[26px] border-b-[44px] border-x-transparent border-b-emerald-700/70" />
          <div className="absolute left-1/2 top-8 h-0 w-0 -translate-x-1/2 border-x-[38px] border-b-[56px] border-x-transparent border-b-emerald-800/70" />
          <div className="absolute left-1/2 top-[4.5rem] h-0 w-0 -translate-x-1/2 border-x-[50px] border-b-[68px] border-x-transparent border-b-emerald-900/70" />
          <div className="absolute bottom-0 left-1/2 h-5 w-2.5 -translate-x-1/2 bg-amber-900/60" />
          <span
            className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 text-xl text-amber-300"
            style={{ animation: "ss-twinkle 2.6s ease-in-out infinite" }}
          >
            ✦
          </span>
        </div>
      </div>

      {/* main gift */}
      <div
        className="relative z-10"
        style={{ transform: "translate(var(--px, 0px), var(--py, 0px))" }}
      >
        <div
          style={{
            animation: "ss-spin 24s linear infinite",
            transformStyle: "preserve-3d",
          }}
        >
          <GiftBox size={180} from="#ef4444" to="#991b1b" />
        </div>
      </div>

      {/* small gifts */}
      <div
        className="absolute bottom-6 left-2 z-10"
        style={{ animation: "ss-bob 7s ease-in-out infinite" }}
      >
        <div
          style={{
            animation: "ss-spin 18s linear infinite reverse",
            transformStyle: "preserve-3d",
          }}
        >
          <GiftBox size={64} from="#f59e0b" to="#b45309" />
        </div>
      </div>
      <div
        className="absolute right-4 top-10 z-10"
        style={{ animation: "ss-bob 9s ease-in-out infinite 1s" }}
      >
        <div
          style={{
            animation: "ss-spin 20s linear infinite",
            transformStyle: "preserve-3d",
          }}
        >
          <GiftBox size={52} from="#10b981" to="#065f46" />
        </div>
      </div>

      {/* baubles */}
      <span
        className="absolute left-8 top-16 h-9 w-9 rounded-full bg-[radial-gradient(circle_at_30%_25%,#fecaca,#dc2626_55%,#450a0a)] shadow-[0_0_28px_rgba(239,68,68,.45)]"
        style={{ animation: "ss-bob 6s ease-in-out infinite" }}
      />
      <span
        className="absolute bottom-16 right-10 h-7 w-7 rounded-full bg-[radial-gradient(circle_at_30%_25%,#fde68a,#d97706_55%,#451a03)] shadow-[0_0_24px_rgba(245,158,11,.45)]"
        style={{ animation: "ss-bob 8s ease-in-out infinite .8s" }}
      />
      <span
        className="absolute right-24 top-4 h-5 w-5 rounded-full bg-[radial-gradient(circle_at_30%_25%,#d1fae5,#059669_55%,#022c22)] shadow-[0_0_20px_rgba(16,185,129,.45)]"
        style={{ animation: "ss-bob 7s ease-in-out infinite 1.6s" }}
      />
    </div>
  );
}
