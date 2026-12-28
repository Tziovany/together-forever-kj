// Logo KM Together Forever en SVG; usa las fuentes de la página.
// La versión independiente para diseño e impresión está en public/marca/logo-km.svg.

function Icono({ gradiente }: { gradiente: string }) {
  return (
    <>
      <defs>
        <linearGradient id={gradiente} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff6fa5" />
          <stop offset="1" stopColor="#ff8a65" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="#fff0f6" />
      <rect x="22" y="50" width="76" height="18" rx="7" fill="#ff4f8b" />
      <rect x="28" y="64" width="64" height="40" rx="10" fill={`url(#${gradiente})`} />
      <rect x="55" y="50" width="10" height="18" fill="#9b7bff" />
      <path d="M60 50 C50 42 38 36 44 26 C49 18 57 21 60 28 C63 21 71 18 76 26 C82 36 70 42 60 50 Z" fill="#9b7bff" />
      <text x="60" y="95" fontSize="24" textAnchor="middle" fill="#fff" fontFamily="var(--font-fredoka), sans-serif" fontWeight="700">
        KM
      </text>
      <path d="M18 28 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#ffc94d" />
      <path d="M100 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffc94d" />
    </>
  );
}

export function LogoIcono({ className = "", gradiente = "km-icono" }: { className?: string; gradiente?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="KM">
      <Icono gradiente={gradiente} />
    </svg>
  );
}

export function LogoCompleto({ className = "", gradiente = "km-logo" }: { className?: string; gradiente?: string }) {
  return (
    <svg viewBox="0 0 560 160" className={className} role="img" aria-label="KM Together Forever - detalles que perduran">
      <g transform="translate(20 20)">
        <Icono gradiente={gradiente} />
      </g>
      <text x="160" y="88" fontSize="50" fill="#ff4f8b" fontFamily="var(--font-pacifico), cursive">
        Together Forever
      </text>
      <text x="164" y="124" fontSize="17" fill="#9b7bff" letterSpacing="3" fontFamily="var(--font-fredoka), sans-serif" fontWeight="600">
        DETALLES QUE PERDURAN · BOGOTÁ
      </text>
    </svg>
  );
}
