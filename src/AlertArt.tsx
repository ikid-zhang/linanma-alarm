export default function AlertArt() {
  return (
    <svg className="alertArt" viewBox="0 0 260 152" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".4" stopColor="#95deff" />
          <stop offset=".62" stopColor="#fff" />
          <stop offset="1" stopColor="#64aeff" />
        </linearGradient>
        <linearGradient id="glass" x2=".85" y2="1">
          <stop stopColor="#a6eeff" />
          <stop offset=".52" stopColor="#358fff" />
          <stop offset="1" stopColor="#0644c8" />
        </linearGradient>
        <linearGradient id="city" x2="0" y2="1">
          <stop stopColor="#b4e5ff" stopOpacity=".45" />
          <stop offset="1" stopColor="#a7ddff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 26 }, (_, i) => (
        <rect
          key={i}
          x={i * 11}
          y={94 - 30 * Math.sin(i * 27)}
          width={8 + (i % 4)}
          height="75"
          fill="url(#city)"
          opacity={0.18 + i * 0.023}
        />
      ))}
      {[1, 2, 3].map((i) => (
        <ellipse
          key={i}
          cx="153"
          cy="121"
          rx={32 + i * 18}
          ry={6 + i * 4}
          stroke="#bef2ff"
          opacity={0.8 - 0.15 * i}
          fill="#77dfff"
          fillOpacity=".1"
        />
      ))}
      <g transform="translate(0 -2) rotate(10 155 68)">
        <path
          d="M158 11Q185 26 209 29V62Q208 102 158 125Q109 105 109 62V29Q135 25 158 11"
          fill="#0858df"
        />
        <path
          d="M152 9Q179 24 203 27V60Q202 100 152 123Q103 103 103 60V27Q129 23 152 9"
          stroke="#c6f4ff"
          strokeWidth="2"
          fill="url(#rim)"
        />
        <path
          d="M152 18Q174 30 195 34V60Q194 94 152 114Q111 96 111 60V34Q135 29 152 18"
          fill="url(#glass)"
          stroke="#4188eb"
          strokeWidth="2"
        />
        <path d="M152 19Q174 31 194 35V60Q193 94 152 113" fill="#165fea" opacity=".36" />
        <path
          d="M132 65L147 79L174 48"
          stroke="#195ee0"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M131 62L146 76L173 45"
          stroke="white"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path d="M85 54C-12 131 165 85 221 53Q252 33 206 35" stroke="#befaff" opacity=".65" />
      <circle cx="77" cy="91" r="3" fill="white" />
      <circle cx="223" cy="52" r="2.6" fill="#fff" />
    </svg>
  );
}
