"use client";

import type { RoomState } from "@/lib/types";

export default function Reveal({ state }: { state: RoomState }) {
  const rows = state.reveal ?? [];
  const mine = rows.filter((r) => r.claimer_id === state.me?.id);

  return (
    <div className="paper-frame">
      <div className="paper">
        <p className="font-display text-2xl leading-none text-[#3b2a1c]">
          The big reveal
        </p>

        {mine.length > 0 && (
          <div className="mt-3 rounded-lg border border-dashed border-[#8a6a44]/40 p-3">
            <p className="font-serif text-[9px] uppercase tracking-[0.2em] text-[#8a6a44]">
              You gifted
            </p>
            <ul className="mt-1 space-y-1">
              {mine.map((r) => (
                <li
                  key={r.gift_id}
                  className="flex items-baseline justify-between gap-3 font-chalk text-lg text-[#3b2a1c]"
                >
                  <span>{r.gift}</span>
                  <span className="text-[#8a6a44]">
                    → {r.recipient ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#8a6a44]/40 font-serif text-[9px] uppercase tracking-[0.18em] text-[#8a6a44]">
                <th className="py-2 pr-3 font-medium">Gift</th>
                <th className="py-2 pr-3 font-medium">Wanted by</th>
                <th className="py-2 pr-3 font-medium">Gifted by</th>
                <th className="py-2 font-medium">To</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr
                  key={r.gift_id}
                  className="border-b border-dashed border-[#8a6a44]/20 font-chalk text-lg text-[#3b2a1c]"
                >
                  <td className="py-1.5 pr-3">{r.gift}</td>
                  <td className="py-1.5 pr-3">{r.owner}</td>
                  <td className="py-1.5 pr-3">
                    {r.claimer ?? (
                      <span className="text-[#8a6a44]/60">nobody</span>
                    )}
                  </td>
                  <td className="py-1.5">
                    {r.recipient ?? (
                      <span className="text-[#8a6a44]/60">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
