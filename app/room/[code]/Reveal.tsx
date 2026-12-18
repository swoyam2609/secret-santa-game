"use client";

import type { RoomState } from "@/lib/types";

export default function Reveal({ state }: { state: RoomState }) {
  const rows = state.reveal ?? [];
  const mine = rows.find((r) => r.claimer_id === state.me?.id);

  return (
    <div className="space-y-4">
      {mine && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-xs uppercase tracking-wider text-emerald-300/70">
            You gifted
          </p>
          <p className="mt-1 text-lg font-semibold text-emerald-200">
            {mine.gift}
          </p>
          <p className="mt-1 text-sm text-emerald-200/70">
            to {mine.recipient ?? "—"}
          </p>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-zinc-800">
        <table className="w-full text-sm">
          <thead className="bg-zinc-900 text-left text-[10px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Gift</th>
              <th className="px-4 py-3 font-medium">Wanted by</th>
              <th className="px-4 py-3 font-medium">Gifted by</th>
              <th className="px-4 py-3 font-medium">To</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {rows.map((r) => (
              <tr key={r.gift_id} className="bg-zinc-950/40">
                <td className="px-4 py-3 text-zinc-200">{r.gift}</td>
                <td className="px-4 py-3 text-zinc-300">{r.owner}</td>
                <td className="px-4 py-3">
                  {r.claimer ?? <span className="text-zinc-600">nobody</span>}
                </td>
                <td className="px-4 py-3">
                  {r.recipient ?? <span className="text-zinc-600">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
