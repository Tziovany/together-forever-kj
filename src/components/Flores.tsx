// Adornos de flores al estilo del logo: flor rosa pastel con centro dorado, hojas verde salvia y mariposa dorada.
// Son decorativos (aria-hidden) y se dibujan en SVG para que pesen poco y se vean nítidos a cualquier tamaño.

type Props = { className?: string };

const PETALO = "M0 0 C -15 -6 -19 -30 0 -38 C 19 -30 15 -6 0 0 Z";
const HOJA = "M0 0 C 12 -14 34 -14 48 0 C 34 14 12 14 0 0 Z";

function Petalos({ escala = 1 }: { escala?: number }) {
  return (
    <g transform={`scale(${escala})`}>
      {[0, 72, 144, 216, 288].map((giro) => (
        <path key={giro} d={PETALO} transform={`rotate(${giro})`} fill="url(#flor-petalo)" stroke="#e29aab" strokeWidth="1" />
      ))}
      {[36, 108, 180, 252, 324].map((giro) => (
        <path key={giro} d="M0 -6 L0 -17" transform={`rotate(${giro})`} stroke="#e7a9b6" strokeWidth="1" strokeLinecap="round" />
      ))}
      <circle r="8" fill="#e6c98a" stroke="#c49a4c" strokeWidth="1.2" />
      {[0, 60, 120, 180, 240, 300].map((giro) => (
        <circle key={giro} cx="0" cy="-11" r="1.6" fill="#a67c35" transform={`rotate(${giro})`} />
      ))}
    </g>
  );
}

function Hoja({ giro, x = 0, y = 0, largo = 1 }: { giro: number; x?: number; y?: number; largo?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${largo})`}>
      <path d={HOJA} fill="url(#flor-hoja)" stroke="#6b8459" strokeWidth="1" />
      <path d="M2 0 C 18 -2 32 -2 46 0" stroke="#5d7550" strokeWidth="0.8" fill="none" />
    </g>
  );
}

function Degradados() {
  return (
    <defs>
      <radialGradient id="flor-petalo" cx="0" cy="0" r="40" gradientUnits="userSpaceOnUse">
        <stop offset="0.15" stopColor="#e89aab" />
        <stop offset="0.6" stopColor="#f4c3cc" />
        <stop offset="1" stopColor="#fbe3e8" />
      </radialGradient>
      <linearGradient id="flor-hoja" x1="0" y1="-12" x2="0" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#9bb487" />
        <stop offset="1" stopColor="#7f9a6c" />
      </linearGradient>
    </defs>
  );
}

// Flor sola
export function Flor({ className = "" }: Props) {
  return (
    <svg viewBox="-42 -42 84 84" className={className} aria-hidden="true">
      <Degradados />
      <Petalos />
    </svg>
  );
}

// Flor grande con hojas y un botón, como la del logo
export function Ramito({ className = "" }: Props) {
  return (
    <svg viewBox="-80 -70 160 140" className={className} aria-hidden="true">
      <Degradados />
      <path d="M-6 10 C -30 30 -48 44 -70 56" stroke="#a67c35" strokeWidth="1.4" fill="none" />
      <Hoja giro={150} x={-4} y={6} largo={1.1} />
      <Hoja giro={205} x={-8} y={0} />
      <Hoja giro={-35} x={8} y={-6} largo={0.9} />
      <Hoja giro={25} x={10} y={10} largo={1.05} />
      <Hoja giro={120} x={-40} y={34} largo={0.6} />
      <g transform="translate(-62 50) rotate(-30)">
        <path d="M0 0 C -8 -6 -8 -18 0 -24 C 8 -18 8 -6 0 0 Z" fill="url(#flor-petalo)" stroke="#e29aab" strokeWidth="1" />
        <path d="M-5 -2 L0 4 L5 -2" stroke="#7f9a6c" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
      </g>
      <g transform="translate(0 0) rotate(12)">
        <Petalos escala={1.05} />
      </g>
      <g transform="translate(46 -40) rotate(-8)">
        <Petalos escala={0.38} />
      </g>
    </svg>
  );
}

// Mariposa dorada de trazo fino
export function Mariposa({ className = "" }: Props) {
  return (
    <svg viewBox="-30 -26 60 52" className={className} aria-hidden="true" fill="none" stroke="#c49a4c" strokeWidth="1.4" strokeLinejoin="round">
      <path d="M0 -2 C -6 -20 -26 -26 -26 -12 C -26 -2 -14 2 0 0" fill="#fdf3e3" />
      <path d="M0 2 C -12 4 -20 14 -12 20 C -6 24 -2 14 0 4" fill="#fdf3e3" />
      <path d="M0 -2 C 6 -20 26 -26 26 -12 C 26 -2 14 2 0 0" fill="#fdf3e3" />
      <path d="M0 2 C 12 4 20 14 12 20 C 6 24 2 14 0 4" fill="#fdf3e3" />
      <path d="M-18 -14 C -14 -10 -8 -6 -2 -2 M18 -14 C 14 -10 8 -6 2 -2" strokeWidth="0.7" />
      <path d="M0 -6 L0 14" strokeWidth="2" strokeLinecap="round" stroke="#a67c35" />
      <path d="M0 -6 C -2 -12 -5 -16 -8 -18 M0 -6 C 2 -12 5 -16 8 -18" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

// Pétalo suelto para los pétalos que caen en la portada
export function Petalo({ className = "" }: Props) {
  return (
    <svg viewBox="-12 -20 24 24" className={className} aria-hidden="true">
      <path d="M0 2 C -10 -2 -11 -14 0 -18 C 11 -14 10 -2 0 2 Z" fill="#f4c3cc" stroke="#e29aab" strokeWidth="0.8" />
      <path d="M0 0 L0 -10" stroke="#e7a9b6" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

// Sello redondo dorado con texto en círculo y la flor al centro
export function Sello({ texto, className = "" }: Props & { texto: string }) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} aria-hidden="true">
      <Degradados />
      <circle r="58" fill="#fffdf9" stroke="#c49a4c" strokeWidth="1.5" />
      <circle r="38" fill="none" stroke="#e6c98a" strokeWidth="1" strokeDasharray="2 3" />
      <path id="sello-circulo" d="M0 -46 A46 46 0 1 1 -0.01 -46" fill="none" />
      <text className="font-serif" fontSize="10" fill="#a67c35">
        <textPath href="#sello-circulo" textLength="286" lengthAdjust="spacing">{texto}</textPath>
      </text>
      <Petalos escala={0.72} />
    </svg>
  );
}

const RASGADO =
  "M0 0 L0 16 L8 9 L25 25 L56 13 L79 11 L110 22 L142 17 L165 7 L196 13 L215 8 L244 6 L261 9 L284 5 L311 13 L331 22 L365 19 L393 6 L420 15 L453 23 L476 17 L502 20 L522 23 L548 21 L575 6 L599 8 L628 14 L644 26 L664 20 L696 16 L721 10 L749 22 L769 15 L795 12 L817 19 L835 6 L851 17 L872 18 L898 9 L928 11 L944 8 L964 23 L979 26 L1001 17 L1034 18 L1053 8 L1083 14 L1099 6 L1122 6 L1146 6 L1167 16 L1182 19 L1200 12 L1200 0 Z";

// Borde de papel rasgado: una hoja blanca asoma debajo del papel crema. Con `abajo` se voltea para el borde inferior.
export function PapelRasgado({ className = "", abajo = false }: Props & { abajo?: boolean }) {
  return (
    <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className={`${abajo ? "-scale-y-100" : ""} ${className}`} aria-hidden="true">
      <path d={RASGADO} transform="translate(0 10) scale(1 1.05)" fill="#ffffff" />
      <path d={RASGADO} transform="translate(0 10)" fill="none" stroke="#eedfd2" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <rect width="1200" height="11" fill="#fdf8f2" />
      <path d={RASGADO} transform="translate(0 4)" fill="#fdf8f2" />
    </svg>
  );
}

// Subrayado a mano para los títulos
export function Garabato({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 20" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M4 12 C 30 4 50 18 76 10 S 120 4 146 12 S 184 14 196 6" />
    </svg>
  );
}
