"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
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

export function HomeClient() {
  const router = useRouter();
  const [name, setName] = useStoredName();
  const [mode, setMode] = useState<Mode>("create");
  const [gifts, setGifts] = useState(5);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <main className="relative flex h-dvh flex-col overflow-hidden">
      <SnowCanvas />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(226,59,59,.14),transparent_55%)]" />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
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

      <section className="scroll-area relative z-10 mx-auto grid min-h-0 w-full max-w-6xl flex-1 items-start gap-5 overflow-y-auto px-5 pb-6 pt-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-10 lg:overflow-visible lg:pb-0 lg:pt-0">
        <div className="order-1 flex flex-col items-center text-center lg:order-1 lg:items-start lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/5 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-amber-200/80">
            🎄 A merry little gift exchange
          </p>
          <h1 className="mt-3 bg-gradient-to-b from-amber-50 via-amber-100 to-amber-300 bg-clip-text font-display text-4xl leading-[0.95] text-transparent sm:text-5xl lg:text-6xl">
            Secret Santa Game
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300/90">
            Anonymous wishlists, real-time gift giving. No random name draw —
            everyone picks a gift and chooses who receives it. No account, no
            app, just a room code.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-zinc-400 lg:justify-start">
            <li>🎁 Up to 10 players</li>
            <li>🤫 Secret wishlists</li>
            <li>✨ Live reveal</li>
          </ul>
          <div className="mt-2 hidden w-full max-w-[460px] lg:mt-4 lg:block">
            <GiftScene />
          </div>
        </div>

        <div className="order-2 w-full max-w-md justify-self-center lg:order-2 lg:justify-self-end">
          <div className="paper-frame">
            <div className="paper">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl leading-none text-[#3b2a1c]">
                    Create or join a room
                  </h2>
                  <p className="mt-1 font-chalk text-xl text-[#8a6a44]">
                    Dear Santa,
                  </p>
                </div>
                <div className="paper-stamp">
                  🎅
                  <br />
                  North
                  <br />
                  Pole
                </div>
              </div>

              <label className="ink-label">My name is</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={24}
                placeholder="e.g. Swoyam"
                className="ink-input"
              />

              <div className="mt-4 flex gap-5">
                {(["create", "join"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`ink-tab ${mode === m ? "on" : ""}`}
                  >
                    {m === "create" ? "Create a room" : "Join a room"}
                  </button>
                ))}
              </div>

              {mode === "create" ? (
                <>
                  <label className="ink-label">I&apos;d love</label>
                  <div className="mt-1 flex gap-2">
                    {[2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setGifts(n)}
                        className={`ink-pill ${gifts === n ? "on" : ""}`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 font-chalk text-sm leading-snug text-[#8a6a44]">
                    ideas each · minimum 2 keeps claiming deadlock-free
                  </p>
                </>
              ) : (
                <>
                  <label className="ink-label">Room code</label>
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
                    className="ink-input ink-code"
                  />
                </>
              )}

              {error && (
                <p className="mt-3 font-chalk text-sm text-[#b91c1c]">
                  {error}
                </p>
              )}

              <button
                onClick={go}
                disabled={!canGo || busy}
                className="seal-btn mt-5"
              >
                {busy
                  ? "One moment…"
                  : mode === "create"
                    ? "Seal it 🕯"
                    : "Join the fun 🎁"}
              </button>
            </div>
          </div>

          <p className="mt-3 text-center text-[11px] text-zinc-500">
            No account needed — you get a private session on this device.
          </p>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 py-3 text-center text-[11px] text-zinc-500">
        Made for a merry little Christmas ·{" "}
        <Link
          href="/how-it-works"
          className="underline-offset-4 transition hover:text-amber-100 hover:underline"
        >
          How it works
        </Link>{" "}
        ·{" "}
        <Link
          href="/privacy"
          className="underline-offset-4 transition hover:text-amber-100 hover:underline"
        >
          Privacy &amp; data
        </Link>{" "}
        ·{" "}
        <GitHubLink withLabel className="align-middle hover:text-amber-100" />
      </footer>

      {showIntro && <HowToPlay onDone={dismissIntro} />}
    </main>
  );
}
