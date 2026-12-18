"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GitHubLink } from "@/components/GitHubLink";
import { GiftScene } from "@/components/GiftScene";
import { HowToPlay } from "@/components/HowToPlay";
import { MusicToggle } from "@/components/MusicToggle";
import { SnowCanvas } from "@/components/SnowCanvas";
import { useStoredName } from "@/lib/name";
import { ensureSession, rpc } from "@/lib/supabase";

type Mode = "create" | "join";

const noopSubscribe = () => () => {};

export default function Home() {
  const router = useRouter();
  const [name, setName] = useStoredName();
  const [mode, setMode] = useState<Mode>("create");
  const [gifts, setGifts] = useState(5);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const seenIntro = useSyncExternalStore(
    noopSubscribe,
    () => localStorage.getItem("ss_intro_seen") === "1",
    () => true,
  );
  const [dismissedIntro, setDismissedIntro] = useState(false);
  const [replayIntro, setReplayIntro] = useState(false);
  const showIntro = replayIntro || (!seenIntro && !dismissedIntro);

  const dismissIntro = useCallback(() => {
    localStorage.setItem("ss_intro_seen", "1");
    setDismissedIntro(true);
    setReplayIntro(false);
  }, []);

  const trimmed = name.trim();
  const nameOk = trimmed.length >= 1 && trimmed.length <= 24;
  const canGo = nameOk && (mode === "create" || code.length === 6);

  function pick(next: Mode) {
    setMode(next);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function go() {
    if (!canGo || busy) return;
    setBusy(true);
    setError(null);
    try {
      await ensureSession();
      setName(trimmed);
      if (mode === "create") {
        const res = await rpc<{ code: string }>("create_room", {
          p_name: trimmed,
          p_gifts_per_person: gifts,
        });
        router.push(`/room/${res.code}`);
      } else {
        const res = await rpc<{ code: string }>("join_room", {
          p_code: code,
          p_name: trimmed,
        });
        router.push(`/room/${res.code}`);
      }
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden">
      <SnowCanvas />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(226,59,59,.14),transparent_55%)]" />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <span className="flex items-center gap-2 font-display text-xl text-amber-100 sm:text-2xl">
          <span className="text-2xl">🎅</span> Secret Santa
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setReplayIntro(true)}
            className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-amber-200/40 hover:text-amber-100"
          >
            How it works
          </button>
          <GitHubLink className="h-8 w-8 justify-center rounded-full border border-white/10 text-zinc-300 hover:border-amber-200/40 hover:text-amber-100" />
          <MusicToggle />
        </div>
      </header>

      <section className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-5 pb-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-4">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/5 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-amber-200/80">
            🎄 A merry little gift exchange
          </p>
          <h1 className="mt-5 bg-gradient-to-b from-amber-50 via-amber-100 to-amber-300 bg-clip-text font-display text-6xl leading-[0.9] text-transparent sm:text-7xl lg:text-8xl">
            Secret Santa
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-zinc-300/90 lg:mx-0">
            Anonymous wishlists, real-time gift giving. No account, no app —
            just a room code and a little Christmas magic.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <button
              onClick={() => pick("create")}
              className="rounded-full bg-gradient-to-b from-red-500 to-red-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(239,68,68,.9)] transition hover:from-red-400 hover:to-red-500"
            >
              Create a room
            </button>
            <button
              onClick={() => pick("join")}
              className="rounded-full border border-amber-200/25 px-6 py-3 text-sm font-semibold text-amber-100 transition hover:border-amber-200/60 hover:bg-amber-200/5"
            >
              Join with a code
            </button>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs text-zinc-400 lg:justify-start">
            <li>🎁 Up to 10 players</li>
            <li>🤫 Secret wishlists</li>
            <li>✨ Live reveal</li>
          </ul>
        </div>
        <GiftScene />
      </section>

      <section
        ref={formRef}
        className="relative z-10 mx-auto w-full max-w-md px-5 pb-20 sm:px-8"
      >
        <div className="rounded-[2rem] border border-amber-100/10 bg-[#0a1a13]/80 p-6 shadow-[0_40px_100px_-30px_rgba(0,0,0,.9)] backdrop-blur-xl">
          <label className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-200/60">
            Your name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="e.g. Swoyam"
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-amber-50 outline-none transition placeholder:text-zinc-600 focus:border-amber-300/50"
          />

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-black/30 p-1">
            {(["create", "join"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  mode === m
                    ? "bg-amber-200/10 text-amber-100 shadow"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {m === "create" ? "Create room" : "Join room"}
              </button>
            ))}
          </div>

          {mode === "create" ? (
            <div className="mt-5">
              <label className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-200/60">
                Gift ideas per person
              </label>
              <div className="mt-2 flex gap-2">
                {[2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setGifts(n)}
                    className={`h-10 flex-1 rounded-xl border text-sm font-semibold transition ${
                      gifts === n
                        ? "border-amber-300/60 bg-amber-300/10 text-amber-200"
                        : "border-white/10 text-zinc-400 hover:border-white/25"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                Everyone submits this many ideas. Minimum 2 keeps claiming
                deadlock-free.
              </p>
            </div>
          ) : (
            <div className="mt-5">
              <label className="text-[11px] font-medium uppercase tracking-[0.2em] text-amber-200/60">
                Room code
              </label>
              <input
                value={code}
                onChange={(e) =>
                  setCode(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, "")
                      .slice(0, 6),
                  )
                }
                placeholder="ABC123"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 font-mono text-lg tracking-[0.35em] text-amber-50 outline-none transition placeholder:tracking-[0.35em] placeholder:text-zinc-600 focus:border-amber-300/50"
              />
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            onClick={go}
            disabled={!canGo || busy}
            className="mt-5 w-full rounded-xl bg-gradient-to-b from-red-500 to-red-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(239,68,68,.9)] transition hover:from-red-400 hover:to-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy
              ? "One moment…"
              : mode === "create"
                ? "Create room"
                : "Join room"}
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-zinc-500">
          No account needed — you get a private session on this device.
        </p>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-5 text-center text-[11px] text-zinc-500">
        Made for a merry little Christmas ·{" "}
        <Link
          href="/privacy"
          className="underline-offset-4 transition hover:text-amber-100 hover:underline"
        >
          Privacy &amp; data
        </Link>{" "}
        ·{" "}
        <GitHubLink
          withLabel
          className="align-middle hover:text-amber-100"
        />
      </footer>

      {showIntro && <HowToPlay onDone={dismissIntro} />}
    </main>
  );
}
