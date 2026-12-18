import type { ReactNode } from "react";

/** Eight festive characters, assigned to players by join order. */
export const CHARACTER_COUNT = 8;

const ART: ReactNode[] = [
  // 0 — Santa
  <>
    <path d="M26 100c0-14 11-24 24-24s24 10 24 24z" fill="#c0261f" />
    <rect x="26" y="88" width="48" height="6" fill="#3b2a1c" />
    <path d="M32 50c0 16 8 26 18 26s18-10 18-26z" fill="#f7f2e7" />
    <circle cx="50" cy="42" r="13" fill="#f3c9a6" />
    <g className="char-blink">
      <circle cx="45" cy="41" r="1.9" fill="#3b2a1c" />
      <circle cx="55" cy="41" r="1.9" fill="#3b2a1c" />
    </g>
    <circle cx="50" cy="46" r="2.8" fill="#e08a7a" />
    <path d="M34 32c0-11 7-19 16-19s16 8 16 19z" fill="#c0261f" />
    <rect x="31" y="30" width="38" height="7" rx="3.5" fill="#f7f2e7" />
    <circle cx="66" cy="16" r="5" fill="#f7f2e7" />
  </>,
  // 1 — Elf
  <>
    <path d="M28 100c0-13 10-22 22-22s22 9 22 22z" fill="#1f7a4d" />
    <path d="M38 80h24l-4 8H42z" fill="#c0261f" />
    <circle cx="50" cy="44" r="14" fill="#f3c9a6" />
    <path d="M36 42l-9-5 7 11z" fill="#f3c9a6" />
    <path d="M64 42l9-5-7 11z" fill="#f3c9a6" />
    <g className="char-blink">
      <circle cx="45" cy="43" r="1.9" fill="#3b2a1c" />
      <circle cx="55" cy="43" r="1.9" fill="#3b2a1c" />
    </g>
    <path d="M46 50q4 3 8 0" stroke="#b06a4a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <path d="M34 34c2-13 9-20 16-20s14 7 16 20z" fill="#1f7a4d" />
    <path d="M34 34h32" stroke="#0f5132" strokeWidth="3" strokeLinecap="round" />
    <circle cx="66" cy="14" r="4.5" fill="#e8c46a" />
  </>,
  // 2 — Reindeer
  <>
    <path d="M34 26c-4-8-10-10-14-8 3 1 5 4 5 8" stroke="#8a5a2b" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M66 26c4-8 10-10 14-8-3 1-5 4-5 8" stroke="#8a5a2b" strokeWidth="3" fill="none" strokeLinecap="round" />
    <ellipse cx="50" cy="52" rx="22" ry="20" fill="#a9713d" />
    <ellipse cx="50" cy="64" rx="13" ry="11" fill="#e0c39a" />
    <ellipse cx="30" cy="36" rx="6" ry="4" fill="#a9713d" transform="rotate(-25 30 36)" />
    <ellipse cx="70" cy="36" rx="6" ry="4" fill="#a9713d" transform="rotate(25 70 36)" />
    <g className="char-blink">
      <circle cx="42" cy="48" r="2.2" fill="#2b1a0e" />
      <circle cx="58" cy="48" r="2.2" fill="#2b1a0e" />
    </g>
    <circle cx="50" cy="62" r="4.5" fill="#c0261f" />
    <path d="M44 72q6 4 12 0" stroke="#2b1a0e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
  </>,
  // 3 — Snowman
  <>
    <circle cx="50" cy="76" r="21" fill="#f7f2e7" />
    <circle cx="50" cy="42" r="16" fill="#f7f2e7" />
    <rect x="34" y="24" width="32" height="5" rx="2.5" fill="#2b1a0e" />
    <rect x="40" y="10" width="20" height="15" rx="2" fill="#2b1a0e" />
    <g className="char-blink">
      <circle cx="45" cy="40" r="2" fill="#2b1a0e" />
      <circle cx="55" cy="40" r="2" fill="#2b1a0e" />
    </g>
    <path d="M50 45l10 4-10 3z" fill="#e07a2b" />
    <path d="M38 56h24v5H38z" fill="#c0261f" />
    <path d="M58 61l6 12-5 1-5-11z" fill="#c0261f" />
    <circle cx="50" cy="70" r="2" fill="#2b1a0e" />
    <circle cx="50" cy="80" r="2" fill="#2b1a0e" />
    <circle cx="50" cy="90" r="2" fill="#2b1a0e" />
  </>,
  // 4 — Gingerbread
  <>
    <path d="M50 22c8 0 14 6 14 13v6l10-4c4-1 6 3 4 6l-9 8 3 10c1 4-3 6-6 4l-9-6-9 6c-3 2-7 0-6-4l3-10-9-8c-2-3 0-7 4-6l10 4v-6c0-7 6-13 14-13z" fill="#a9713d" />
    <g className="char-blink">
      <circle cx="45" cy="34" r="2" fill="#2b1a0e" />
      <circle cx="55" cy="34" r="2" fill="#2b1a0e" />
    </g>
    <path d="M44 42q6 5 12 0" stroke="#f7f2e7" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M40 50q10 6 20 0" stroke="#f7f2e7" strokeWidth="2" fill="none" strokeLinecap="round" />
    <circle cx="50" cy="56" r="2.4" fill="#c0261f" />
    <circle cx="50" cy="64" r="2.4" fill="#1f7a4d" />
  </>,
  // 5 — Penguin
  <>
    <ellipse cx="50" cy="62" rx="24" ry="30" fill="#1b2a3a" />
    <ellipse cx="50" cy="68" rx="15" ry="22" fill="#f7f2e7" />
    <ellipse cx="50" cy="40" rx="18" ry="16" fill="#1b2a3a" />
    <ellipse cx="50" cy="44" rx="12" ry="10" fill="#f7f2e7" />
    <g className="char-blink">
      <circle cx="44" cy="38" r="2" fill="#0b1420" />
      <circle cx="56" cy="38" r="2" fill="#0b1420" />
    </g>
    <path d="M50 44l7 4-7 4z" fill="#e07a2b" />
    <path d="M34 56h32v6H34z" fill="#c0261f" />
    <path d="M62 62l5 10-4 1-4-9z" fill="#c0261f" />
    <ellipse cx="40" cy="92" rx="7" ry="3.5" fill="#e07a2b" />
    <ellipse cx="60" cy="92" rx="7" ry="3.5" fill="#e07a2b" />
  </>,
  // 6 — Polar bear
  <>
    <circle cx="30" cy="30" r="9" fill="#f2ede2" />
    <circle cx="70" cy="30" r="9" fill="#f2ede2" />
    <circle cx="30" cy="30" r="4.5" fill="#d8cfc0" />
    <circle cx="70" cy="30" r="4.5" fill="#d8cfc0" />
    <circle cx="50" cy="52" r="26" fill="#f7f2e7" />
    <ellipse cx="50" cy="62" rx="14" ry="11" fill="#efe6d6" />
    <g className="char-blink">
      <circle cx="41" cy="48" r="2.2" fill="#2b1a0e" />
      <circle cx="59" cy="48" r="2.2" fill="#2b1a0e" />
    </g>
    <ellipse cx="50" cy="58" rx="4" ry="3" fill="#2b1a0e" />
    <path d="M50 61v4" stroke="#2b1a0e" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M44 66q6 4 12 0" stroke="#2b1a0e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    <path d="M30 78h40v6H30z" fill="#1f7a4d" />
    <path d="M64 84l6 10-5 1-4-9z" fill="#1f7a4d" />
  </>,
  // 7 — Nutcracker
  <>
    <rect x="38" y="8" width="24" height="22" rx="2" fill="#1b2a3a" />
    <rect x="36" y="26" width="28" height="5" rx="2" fill="#e8c46a" />
    <circle cx="50" cy="44" r="14" fill="#f3c9a6" />
    <g className="char-blink">
      <circle cx="45" cy="42" r="2" fill="#2b1a0e" />
      <circle cx="55" cy="42" r="2" fill="#2b1a0e" />
    </g>
    <path d="M42 52h16v4H42z" fill="#f7f2e7" />
    <path d="M38 56c0 10 5 16 12 16s12-6 12-16z" fill="#f7f2e7" />
    <path d="M30 100c0-14 9-24 20-24s20 10 20 24z" fill="#c0261f" />
    <rect x="44" y="76" width="12" height="24" fill="#e8c46a" />
    <circle cx="30" cy="80" r="4" fill="#e8c46a" />
    <circle cx="70" cy="80" r="4" fill="#e8c46a" />
  </>,
];

export function Character({
  index,
  className = "",
}: {
  index: number;
  className?: string;
}) {
  const i = ((index % CHARACTER_COUNT) + CHARACTER_COUNT) % CHARACTER_COUNT;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g className="char-bob">{ART[i]}</g>
    </svg>
  );
}
