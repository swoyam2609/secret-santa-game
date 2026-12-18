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
    <div className="paper-frame">
      <div className="paper">
        <p className="font-display text-2xl leading-none text-[#3b2a1c]">
          You&apos;re invited
        </p>
        <p className="mt-1 font-chalk text-xl text-[#8a6a44]">
          to room <span className="ink-code text-[#3b2a1c]">{code}</span>
        </p>

        <label className="ink-label">My name is</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={24}
          placeholder="Your name"
          className="ink-input"
        />

        {error && (
          <p className="mt-3 font-chalk text-sm text-[#b91c1c]">{error}</p>
        )}

        <button
          onClick={join}
          disabled={!name.trim() || busy}
          className="seal-btn mt-5"
        >
          {busy ? "Joining…" : "Join the fun 🎁"}
        </button>
      </div>
    </div>
  );
}
