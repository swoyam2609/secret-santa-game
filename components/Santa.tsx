export function Santa() {
  return (
    <svg viewBox="0 0 220 280" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="santa-coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
        <radialGradient id="santa-cheek" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f87171" stopOpacity="0.75" />
          <stop offset="1" stopColor="#f87171" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="santa-bob">
        {/* legs */}
        <rect x="84" y="244" width="20" height="26" rx="6" fill="#1f2937" />
        <rect x="116" y="244" width="20" height="26" rx="6" fill="#1f2937" />

        {/* arms */}
        <g className="santa-wave">
          <path
            d="M68 176 Q48 166 40 146"
            stroke="url(#santa-coat)"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="38" cy="142" r="9" fill="#f6c9a8" />
        </g>
        <g>
          <path
            d="M152 176 Q176 184 184 198"
            stroke="url(#santa-coat)"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="186" cy="200" r="9" fill="#f6c9a8" />
          <line
            x1="186"
            y1="200"
            x2="214"
            y2="164"
            stroke="#8b5e34"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>

        {/* body */}
        <path
          d="M62 162 Q54 236 70 248 L150 248 Q166 236 158 162 Q138 176 110 176 Q82 176 62 162 Z"
          fill="url(#santa-coat)"
        />
        <rect x="62" y="198" width="96" height="16" fill="#3b2418" />
        <rect x="102" y="196" width="16" height="20" rx="2" fill="#fbbf24" />
        <rect x="66" y="236" width="88" height="14" rx="7" fill="#f8fafc" />

        {/* head */}
        <ellipse cx="110" cy="100" rx="34" ry="32" fill="#f6c9a8" />
        <path
          d="M74 98 Q70 158 110 166 Q150 158 146 98 Q138 130 110 130 Q82 130 74 98 Z"
          fill="#f8fafc"
        />
        <ellipse
          cx="98"
          cy="116"
          rx="12"
          ry="6"
          fill="#f8fafc"
          transform="rotate(-8 98 116)"
        />
        <ellipse
          cx="122"
          cy="116"
          rx="12"
          ry="6"
          fill="#f8fafc"
          transform="rotate(8 122 116)"
        />
        <circle cx="110" cy="108" r="7" fill="#e89b7a" />
        <g className="santa-blink">
          <circle cx="96" cy="92" r="4" fill="#2b1a12" />
          <circle cx="124" cy="92" r="4" fill="#2b1a12" />
        </g>
        <circle cx="86" cy="106" r="8" fill="url(#santa-cheek)" />
        <circle cx="134" cy="106" r="8" fill="url(#santa-cheek)" />

        {/* hat */}
        <path d="M62 72 Q72 22 110 24 Q148 22 158 72 Z" fill="url(#santa-coat)" />
        <rect x="54" y="64" width="112" height="18" rx="9" fill="#f8fafc" />
        <g className="santa-pom">
          <circle cx="110" cy="20" r="12" fill="#f8fafc" />
        </g>
      </g>
    </svg>
  );
}
