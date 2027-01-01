/** Original SVG illustration of a modern community-library building (evening glow). */
export function HeroArt({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 420" className={className} role="img" aria-label="Modern library building at dusk" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfe0c2" />
          <stop offset="1" stopColor="#eef6ec" />
        </linearGradient>
        <linearGradient id="roof" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a9743b" />
          <stop offset="1" stopColor="#7c4e22" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="1" stopColor="#ffd98a" />
        </linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3efe6" />
          <stop offset="1" stopColor="#ddd6c6" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="520" height="420" rx="24" fill="url(#sky)" />
      <circle cx="430" cy="78" r="46" fill="#fff6e0" opacity="0.8" />

      {/* trees */}
      <g fill="#2e7d32">
        <circle cx="40" cy="250" r="34" /><circle cx="70" cy="235" r="26" /><rect x="48" y="255" width="8" height="50" fill="#5b3b1a" />
        <circle cx="492" cy="255" r="30" /><circle cx="468" cy="245" r="22" /><rect x="486" y="258" width="7" height="48" fill="#5b3b1a" />
      </g>

      {/* ground */}
      <rect x="0" y="300" width="520" height="120" fill="#cfe6cf" />
      <rect x="0" y="360" width="520" height="60" fill="#bcdcbb" />

      {/* building */}
      <rect x="110" y="150" width="300" height="165" rx="6" fill="url(#wall)" />
      {/* roof slab */}
      <rect x="96" y="132" width="328" height="26" rx="6" fill="url(#roof)" />
      <rect x="96" y="150" width="328" height="7" fill="#5f3c1b" opacity="0.5" />
      {/* glass front with warm interior */}
      <rect x="150" y="165" width="220" height="150" rx="4" fill="url(#glass)" />
      <g stroke="#caa85a" strokeWidth="2" opacity="0.7">
        <line x1="205" y1="165" x2="205" y2="315" /><line x1="260" y1="165" x2="260" y2="315" /><line x1="315" y1="165" x2="315" y2="315" />
        <line x1="150" y1="215" x2="370" y2="215" /><line x1="150" y1="265" x2="370" y2="265" />
      </g>
      {/* silhouetted readers */}
      <g fill="#1b5e20" opacity="0.5">
        <circle cx="180" cy="288" r="7" /><rect x="173" y="295" width="14" height="18" rx="4" />
        <circle cx="232" cy="288" r="7" /><rect x="225" y="295" width="14" height="18" rx="4" />
        <circle cx="338" cy="288" r="7" /><rect x="331" y="295" width="14" height="18" rx="4" />
      </g>
      {/* shelves hint */}
      <g fill="#2e7d32" opacity="0.35">
        <rect x="158" y="175" width="40" height="30" /><rect x="322" y="175" width="40" height="30" />
      </g>
      {/* entrance steps */}
      <rect x="235" y="315" width="50" height="10" fill="#c9bfa8" />
      <rect x="225" y="325" width="70" height="10" fill="#bdb299" />

      {/* sign */}
      <rect x="120" y="170" width="24" height="120" rx="3" fill="#1b5e20" />
      <text x="132" y="232" fill="#fff" fontSize="11" fontWeight="700" textAnchor="middle" transform="rotate(90 132 232)">LIBRARY</text>
    </svg>
  );
}
