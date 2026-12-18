"use client";

import { useState } from "react";
import { useStoredName } from "@/lib/name";
import { rpc } from "@/lib/supabase";

export default function JoinCard({
  code,
  onJoined,
}: {
  code: string;
  onJoined: () => void;
}) {
  const [name, setName] = useStoredName();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join() {
    const trimmed = name.trim();
    if (!trimmed || busy) return;
    setBusy(true);
    setError(null);
    try {
      await rpc("join_room", { p_code: code, p_name: trimmed });
      setName(trimmed);
      onJoined();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
      <p className="text-sm text-zinc-400">
        You are not in this room yet. Enter a name to join{" "}
        <span className="font-mono text-zinc-200">{code}</span>.
      </p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={24}
        placeholder="Your name"
        className="mt-4 w-full rounded-xl border border-zinc-700 bg-zinc-950/60 px-3 py-2.5 text-sm outline-none transition placeholder:text-zinc-600 focus:border-red-500"
      />
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <button
        onClick={join}
        disabled={!name.trim() || busy}
        className="mt-4 w-full rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "Joining…" : "Join room"}
      </button>
    </div>
  );
}
