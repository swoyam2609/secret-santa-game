"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ensureSession, rpc, supabase } from "@/lib/supabase";
import type { RoomState, RoomStatus } from "@/lib/types";
import JoinCard from "./JoinCard";
import Lobby from "./Lobby";
import SubmitGifts from "./SubmitGifts";
import ClaimBoard from "./ClaimBoard";
import Reveal from "./Reveal";
import { MusicToggle } from "@/components/MusicToggle";

const STATUS_LABEL: Record<RoomStatus, string> = {
  lobby: "Lobby",
  submitting: "Wishlists",
  claiming: "Gifting",
  revealed: "Revealed",
};

async function fetchState(code: string): Promise<RoomState> {
  await ensureSession();
  return rpc<RoomState>("get_state", { p_code: code });
}

export default function RoomClient({ code }: { code: string }) {
  const [state, setState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const next = await fetchState(code);
      setState(next);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const next = await fetchState(code);
        if (!active) return;
        setState(next);
        setError(null);
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [code]);

  const roomId = state?.room.id;

  useEffect(() => {
    if (!roomId) return;
    const sb = supabase();
    let timer: number | undefined;

    const refresh = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => void load(), 120);
    };

    const channel = sb
      .channel(`room:${roomId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms", filter: `id=eq.${roomId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "players", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "claim_events", filter: `room_id=eq.${roomId}` },
        refresh,
      )
      .subscribe();

    return () => {
      clearTimeout(timer);
      void sb.removeChannel(channel);
    };
  }, [roomId, load]);

  async function copyLink() {
    if (!state) return;
    await navigator.clipboard.writeText(
      `${location.origin}/room/${state.room.code}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  if (loading) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <p className="animate-pulse text-sm text-zinc-500">Loading room…</p>
      </main>
    );
  }

  if (!state) {
    return (
      <main className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center">
          <p className="text-sm text-red-300">{error ?? "Room not found"}</p>
          <Link
            href="/"
            className="mt-4 inline-block text-sm font-medium text-zinc-300 underline"
          >
            Back to start
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="shrink-0 border-b border-zinc-800">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl">🎅</span>
            <span className="font-display text-lg">Secret Santa</span>
          </Link>
          <div className="flex items-center gap-2">
            <MusicToggle />
            <button
              onClick={copyLink}
              title="Copy invite link"
              className="rounded-lg border border-zinc-700 px-2.5 py-1.5 font-mono text-sm tracking-[0.2em] text-zinc-200 transition hover:border-zinc-500"
            >
              {state.room.code}
            </button>
            <span className="text-xs text-zinc-500">
              {state.room.player_count}/10
            </span>
          </div>
        </div>
      </header>

      <main
        className={`mx-auto flex w-full flex-1 flex-col overflow-hidden px-4 py-4 ${
          state.room.status === "revealed" ? "max-w-5xl" : "max-w-3xl"
        }`}
      >
        <div className="mb-4 flex shrink-0 items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold">
              {state.me ? `Hey, ${state.me.name}` : "Join the room"}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {state.room.status === "lobby" &&
                "Waiting for the host to start."}
              {state.room.status === "submitting" &&
                "Everyone is writing their wishlist."}
              {state.room.status === "claiming" &&
                "Pick a gift to give — no peeking at owners."}
              {state.room.status === "revealed" && "The big reveal."}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-300">
            {STATUS_LABEL[state.room.status]}
          </span>
        </div>

        {copied && (
          <p className="mb-3 shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
            Invite link copied
          </p>
        )}

        <div className="scroll-area min-h-0 flex-1 overflow-y-auto pr-1">
          {!state.me ? (
            <JoinCard code={state.room.code} onJoined={load} />
          ) : (
            <>
              {state.room.status === "lobby" && (
                <Lobby state={state} onChanged={load} />
              )}
              {state.room.status === "submitting" && (
                <SubmitGifts state={state} onChanged={load} />
              )}
              {state.room.status === "claiming" && (
                <ClaimBoard state={state} onChanged={load} />
              )}
              {state.room.status === "revealed" && <Reveal state={state} />}
            </>
          )}
        </div>
      </main>

      <footer className="shrink-0 border-t border-white/5 py-3 text-center text-[11px] text-zinc-500">
        <Link
          href="/privacy"
          className="transition hover:text-amber-100"
        >
          Privacy &amp; data
        </Link>
      </footer>
    </div>
  );
}
