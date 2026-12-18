"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { HowToPlay } from "@/components/HowToPlay";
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
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="text-5xl">🎅</div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight">Secret Santa</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Anonymous wishlists. Real-time gift claiming.
          </p>
          <button
            onClick={() => setReplayIntro(true)}
            className="mt-3 text-xs font-medium text-zinc-500 underline-offset-4 transition hover:text-zinc-300 hover:underline"
          >
            How it works
          </button>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-6 shadow-2xl">
          <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Your name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={24}
            placeholder="e.g. Swoyam"
            className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950/60 px-3 py-2.5 text-sm outline-none transition placeholder:text-zinc-600 focus:border-red-500"
          />

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-zinc-950/60 p-1">
            {(["create", "join"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  mode === m
                    ? "bg-zinc-800 text-white shadow"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {m === "create" ? "Create room" : "Join room"}
              </button>
            ))}
          </div>

          {mode === "create" ? (
            <div className="mt-5">
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Gift ideas per person
              </label>
              <div className="mt-2 flex gap-2">
                {[2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setGifts(n)}
                    className={`h-10 flex-1 rounded-xl border text-sm font-semibold transition ${
                      gifts === n
                        ? "border-red-500 bg-red-500/10 text-red-300"
                        : "border-zinc-700 text-zinc-400 hover:border-zinc-500"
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
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-500">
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
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950/60 px-3 py-2.5 font-mono text-lg tracking-[0.35em] outline-none transition placeholder:tracking-[0.35em] placeholder:text-zinc-600 focus:border-red-500"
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
            className="mt-5 w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy
              ? "One moment…"
              : mode === "create"
                ? "Create room"
                : "Join room"}
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          No account needed — you get a private session on this device.
        </p>
      </div>

      {showIntro && <HowToPlay onDone={dismissIntro} />}
    </main>
  );
}
