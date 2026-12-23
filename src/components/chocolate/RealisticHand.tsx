/**
 * Softly shaded anatomical foreground hand (curled back fingers + rounded natural wrist
 * extending gracefully out toward the lower-left edge + smooth thumb gripping the cardstock
 * edge with zero hard seams). Styled closely after real unboxing POV videos.
 */
export function RealisticHandBack({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 340"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id="hand-palm-grad" x1="15%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor="#f8d6be" />
          <stop offset="48%" stopColor="#e8b693" />
          <stop offset="100%" stopColor="#c78b68" />
        </linearGradient>
        <linearGradient id="hand-finger-grad" x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#f5cfb4" />
          <stop offset="72%" stopColor="#dda783" />
          <stop offset="100%" stopColor="#c18562" />
        </linearGradient>
        <filter id="hand-arm-shadow" x="-20%" y="-10%" width="145%" height="130%">
          <feDropShadow dx="6" dy="10" stdDeviation="8" floodColor="rgba(35, 16, 12, 0.34)" />
        </filter>
      </defs>

      <g filter="url(#hand-arm-shadow)">
        {/* Four softly curled fingers tucked behind the left edge of the cardstock */}
        <rect x="116" y="42" width="70" height="27" rx="13.5" transform="rotate(-12 116 42)" fill="url(#hand-finger-grad)" />
        <rect x="108" y="70" width="80" height="29" rx="14.5" transform="rotate(-7 108 70)" fill="url(#hand-finger-grad)" />
        <rect x="110" y="100" width="76" height="28" rx="14" transform="rotate(-2 110 100)" fill="url(#hand-finger-grad)" />
        <rect x="116" y="128" width="66" height="25" rx="12.5" transform="rotate(4 116 128)" fill="url(#hand-finger-grad)" />

        {/* Soft finger crease shading */}
        <path d="M124 68 C144 65 162 61 178 55" stroke="rgba(140, 82, 54, 0.3)" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M118 98 C140 96 158 93 176 89" stroke="rgba(140, 82, 54, 0.28)" strokeWidth="1.5" strokeLinecap="round" />

        {/* Smooth organic palm & softly tapering forearm reaching gracefully downward */}
        <path
          d="M148 112 C112 108 86 128 74 166 C60 212 36 276 8 346 L112 346 C126 292 146 232 162 184 C172 152 172 118 148 112 Z"
          fill="url(#hand-palm-grad)"
        />
        {/* Warm natural edge highlight along the forearm */}
        <path
          d="M84 168 C68 214 48 274 24 334"
          stroke="rgba(255, 240, 230, 0.42)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Soft inner palm contour shadow */}
        <path
          d="M138 158 C126 196 112 246 98 298"
          stroke="rgba(155, 92, 62, 0.16)"
          strokeWidth="12"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function RealisticHandThumb({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 150 180"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id="thumb-skin-grad" x1="12%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#fbdcc6" />
          <stop offset="50%" stopColor="#ecbda0" />
          <stop offset="100%" stopColor="#cf9472" />
        </linearGradient>
        <linearGradient id="thumb-nail-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff7f3" />
          <stop offset="58%" stopColor="#f6ccc5" />
          <stop offset="100%" stopColor="#e5a69d" />
        </linearGradient>
        <filter id="thumb-soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="5" dy="8" stdDeviation="6" floodColor="rgba(42, 18, 12, 0.34)" />
        </filter>
      </defs>

      <g filter="url(#thumb-soft-shadow)">
        {/* Continuous thumb curving naturally off lower-left edge to grip cardstock */}
        <path
          d="M-6 184 C12 136 32 92 58 60 C74 40 96 32 110 41 C124 50 124 72 110 90 C92 114 70 144 48 184 Z"
          fill="url(#thumb-skin-grad)"
        />
        {/* Subtle organic knuckle shading */}
        <path
          d="M48 100 C57 94 67 96 74 102"
          stroke="rgba(160, 98, 68, 0.24)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M39 112 C49 107 59 109 66 114"
          stroke="rgba(255, 240, 230, 0.4)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Glossy soft-blush thumbnail */}
        <path
          d="M80 51 C88 42 100 39 108 45 C115 51 113 64 105 72 C97 79 86 77 79 71 C73 65 74 58 80 51 Z"
          fill="url(#thumb-nail-grad)"
          stroke="rgba(182, 118, 102, 0.25)"
          strokeWidth="1"
        />
        <path
          d="M87 52 C92 46 99 45 103 48"
          stroke="rgba(255, 255, 255, 0.88)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        {/* Warm skin light along thumb ridge */}
        <path
          d="M16 144 C30 112 46 82 66 60"
          stroke="rgba(255, 244, 236, 0.45)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
