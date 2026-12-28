// Logo KM Together Forever como SVG en línea, para que use las fuentes de la página.
// La versión independiente (para diseño/impresión) está en assets/logo-km.svg.
(function () {
  let n = 0;

  function dibujoIcono(id) {
    return `
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ff6fa5"/><stop offset="1" stop-color="#ff8a65"/>
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="#fff0f6"/>
      <rect x="22" y="50" width="76" height="18" rx="7" fill="#ff4f8b"/>
      <rect x="28" y="64" width="64" height="40" rx="10" fill="url(#${id})"/>
      <rect x="55" y="50" width="10" height="18" fill="#9b7bff"/>
      <path d="M60 50 C50 42 38 36 44 26 C49 18 57 21 60 28 C63 21 71 18 76 26 C82 36 70 42 60 50 Z" fill="#9b7bff"/>
      <text x="60" y="95" font-size="24" text-anchor="middle" fill="#fff"
            font-family="Fredoka, 'Arial Rounded MT Bold', sans-serif" font-weight="700">KM</text>
      <path d="M18 28 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#ffc94d"/>
      <path d="M100 18 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#ffc94d"/>`;
  }

  window.KMLogo = {
    icono() {
      return `<svg viewBox="0 0 120 120" width="100%" role="img" aria-label="KM">${dibujoIcono('kmg' + n++)}</svg>`;
    },
    completo() {
      return `<svg viewBox="0 0 560 160" width="100%" role="img" aria-label="KM Together Forever - detalles que perduran">
        <g transform="translate(20 20)">${dibujoIcono('kmg' + n++)}</g>
        <text x="160" y="88" font-size="50" fill="#ff4f8b" font-family="Pacifico, cursive">Together Forever</text>
        <text x="164" y="124" font-size="17" fill="#9b7bff" letter-spacing="3"
              font-family="Fredoka, sans-serif" font-weight="600">DETALLES QUE PERDURAN · BOGOTÁ</text>
      </svg>`;
    }
  };
})();
