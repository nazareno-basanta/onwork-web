/**
 * Pictogramas de las técnicas (tarjetas de Nosotros, Nachi 01/12/2026: se
 * eligieron en vez de fotos de stock). Cada uno muestra el proceso con formas simples del
 * sistema (cuadrado, triángulo, círculo, diana, pastillas) y el amarillo es
 * siempre la marca del cliente que se aplica: la tinta que pasa por la malla,
 * el bordado, el grabado.
 *
 * Las líneas toman el color del texto (currentColor: crema sobre tinta); el
 * amarillo, de --ow-yellow. Se animan una vez al entrar en pantalla con las
 * clases de globals.css (.picto-…), cuando AnimarAlVer pone data-anim en la
 * tarjeta. Sin JavaScript o con menos movimiento, se ven quietos y completos.
 * Son decorativos: el nombre y el texto de la tarjeta ya dicen lo mismo.
 */
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const AMARILLO = "var(--ow-yellow)";
const TINTA = "var(--ow-black)";

function Svg({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 240 160"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("picto", `picto-${id}`, className)}
    >
      {children}
    </svg>
  );
}

/** Serigrafía: el rasero pasa sobre la malla y la tinta queda en el hueco del diseño. */
function Serigrafia() {
  return (
    <>
      <g strokeWidth={1.5} opacity={0.16}>
        {Array.from({ length: 12 }, (_, k) => (
          <line key={`v${k}`} x1={54 + k * 12} y1={26} x2={54 + k * 12} y2={134} />
        ))}
        {Array.from({ length: 8 }, (_, k) => (
          <line key={`h${k}`} x1={44} y1={38 + k * 12} x2={196} y2={38 + k * 12} />
        ))}
      </g>
      <rect x={92} y={52} width={56} height={56} rx={2} strokeWidth={2} opacity={0.45} />
      <rect className="s-tinta" x={92} y={52} width={56} height={56} rx={2} fill={AMARILLO} stroke="none" />
      <rect x={40} y={22} width={160} height={116} rx={8} />
      <rect className="s-rasero" x={176} y={28} width={10} height={104} rx={5} fill="currentColor" stroke="none" />
    </>
  );
}

/** Tampografía: el tampón baja, toca el objeto curvo y le deja la marca. */
function Tampografia() {
  return (
    <>
      <line x1={44} y1={148} x2={196} y2={148} strokeWidth={3} opacity={0.3} />
      <circle cx={120} cy={121} r={26} />
      <path className="t-marca" d="M101.6 102.6 A26 26 0 0 1 138.4 102.6" stroke={AMARILLO} strokeWidth={8} />
      <g className="t-tampon" fill="currentColor" stroke="none">
        <rect x={112} y={4} width={16} height={12} rx={2} />
        <path d="M88 16 H152 V26 C152 58 138 74 120 74 C102 74 88 58 88 26 Z" />
      </g>
    </>
  );
}

/** Gran formato: el cabezal va y viene sobre el riel y la lona se imprime de arriba abajo. */
function GranFormato() {
  return (
    <>
      <line x1={28} y1={22} x2={212} y2={22} strokeWidth={3} opacity={0.35} />
      <rect className="g-cabezal" x={184} y={14} width={24} height={16} rx={3} fill="currentColor" stroke="none" />
      <g className="g-impresion" stroke="none">
        <circle cx={88} cy={90} r={28} fill={AMARILLO} />
        <rect x={130} y={74} width={56} height={10} rx={5} fill="currentColor" />
        <rect x={130} y={94} width={40} height={10} rx={5} fill="currentColor" opacity={0.6} />
      </g>
      <rect x={36} y={38} width={168} height={104} rx={4} />
      <g fill="currentColor" stroke="none" opacity={0.7}>
        <circle cx={46} cy={48} r={3.5} />
        <circle cx={194} cy={48} r={3.5} />
        <circle cx={46} cy={132} r={3.5} />
        <circle cx={194} cy={132} r={3.5} />
      </g>
    </>
  );
}

/** Offset digital: los cilindros giran y sale la hoja impresa. */
function OffsetDigital({ uid }: { uid: string }) {
  const recorte = `${uid}-recorte`;
  return (
    <>
      <defs>
        <clipPath id={recorte}>
          <rect x={84} y={0} width={156} height={160} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${recorte})`}>
        <g className="o-hoja">
          <rect x={90} y={46} width={118} height={68} rx={4} />
          <rect x={102} y={58} width={34} height={34} rx={3} fill={AMARILLO} stroke="none" />
          <rect x={146} y={62} width={50} height={7} rx={3.5} fill="currentColor" stroke="none" />
          <rect x={146} y={78} width={36} height={7} rx={3.5} fill="currentColor" stroke="none" opacity={0.6} />
        </g>
      </g>
      <g className="o-cilindro">
        <circle cx={62} cy={59} r={20} />
        <line x1={62} y1={59} x2={62} y2={43} strokeWidth={3} />
      </g>
      <g className="o-cilindro o-cilindro-abajo">
        <circle cx={62} cy={101} r={20} />
        <line x1={62} y1={101} x2={62} y2={117} strokeWidth={3} />
      </g>
    </>
  );
}

/**
 * Sublimación y DTF: el transfer (el logo sobre su film) se apoya en la
 * remera, baja la plancha, presiona con calor y sube, y el film se despega:
 * el logo queda en la tela (Nachi, 04/12/2026: antes era una gorra de perfil).
 */
function Sublimacion() {
  return (
    <>
      {/* La remera de frente. */}
      <path d="M100 36 Q120 50 140 36 L162 42 L184 66 L168 80 L158 72 V146 H82 V72 L72 80 L56 66 L78 42 Z" />
      <g className="u-transfer">
        <g stroke="none">
          <circle cx={120} cy={92} r={14} fill={AMARILLO} />
          <path d="M120 84.5 l6.5 11 h-13 z" fill={TINTA} />
        </g>
        {/* El film: el plástico transparente que sostiene el logo hasta que se despega. */}
        <rect
          className="u-film"
          x={96}
          y={68}
          width={48}
          height={48}
          rx={5}
          fill="currentColor"
          fillOpacity={0.12}
          strokeWidth={2}
          strokeDasharray="5 4"
          opacity={0}
        />
      </g>
      {/* La plancha: el plato, el brazo y el mango; el calor sale arriba mientras presiona. */}
      <g className="u-plancha" opacity={0}>
        <g className="u-calor" strokeWidth={3} opacity={0}>
          {[104, 120, 136].map((x) => (
            <path key={x} d={`M${x} 22 q-4 -4 0 -8 q4 -4 0 -8`} />
          ))}
        </g>
        <rect x={100} y={28} width={40} height={10} rx={5} fill="currentColor" stroke="none" />
        <path d="M120 38 V64" strokeWidth={6} />
        <rect x={92} y={64} width={56} height={56} rx={8} fill={TINTA} />
      </g>
    </>
  );
}

/** Bordado: dentro del bastidor, la puntada dibuja la diana de On Work. */
function Bordado({ uid }: { uid: string }) {
  const mascara = `${uid}-puntada`;
  return (
    <>
      <defs>
        <mask id={mascara} maskUnits="userSpaceOnUse" x={0} y={0} width={240} height={160}>
          <circle
            className="b-trazo"
            cx={120}
            cy={82}
            r={28}
            stroke="white"
            strokeWidth={12}
            pathLength={100}
            strokeDasharray="100 100"
            transform="rotate(-90 120 82)"
          />
        </mask>
      </defs>
      <circle cx={120} cy={82} r={62} />
      <circle cx={120} cy={82} r={55} strokeWidth={2} opacity={0.35} />
      <rect x={113} y={10} width={14} height={12} rx={3} fill="currentColor" stroke="none" />
      <circle cx={120} cy={82} r={28} stroke={AMARILLO} strokeWidth={7} strokeDasharray="7 6" mask={`url(#${mascara})`} />
      <circle className="b-centro" cx={120} cy={82} r={9} fill={AMARILLO} stroke="none" />
    </>
  );
}

/** Grabado láser: el cabezal recorre la placa y el haz deja la marca grabada. */
function GrabadoLaser() {
  return (
    <>
      <rect x={36} y={88} width={168} height={54} rx={6} />
      <g strokeWidth={2} opacity={0.18}>
        <path d="M48 100 q40 -6 80 0 t72 0" />
        <path d="M48 132 q40 -6 80 0 t72 0" />
      </g>
      <g className="l-grabado" stroke="none" fill={AMARILLO}>
        <rect x={56} y={106} width={128} height={8} rx={4} />
        <rect x={56} y={120} width={84} height={6} rx={3} opacity={0.7} />
      </g>
      <g className="l-cabezal">
        <rect x={168} y={18} width={32} height={20} rx={4} fill="currentColor" stroke="none" />
        <path d="M178 38 h12 l-6 10 z" fill="currentColor" stroke="none" />
        <line x1={184} y1={50} x2={184} y2={106} stroke={AMARILLO} strokeWidth={3} />
      </g>
    </>
  );
}

/** Impresión UV: la lámpara ilumina y la tinta sobre la superficie rígida se cura. */
function ImpresionUV() {
  return (
    <>
      <rect x={78} y={16} width={84} height={18} rx={5} fill="currentColor" stroke="none" />
      <g className="v-luz" strokeWidth={3} opacity={0.8}>
        {[92, 106, 120, 134, 148].map((x) => (
          <line key={x} x1={x} y1={44} x2={x + (x - 120) * 0.35} y2={66} />
        ))}
      </g>
      <g className="v-tinta" fill={AMARILLO} stroke="none">
        <rect x={66} y={104} width={30} height={30} />
        <path d="M120 104 L137 134 H103 Z" />
        <circle cx={164} cy={119} r={15} />
      </g>
      <rect x={36} y={96} width={168} height={46} rx={4} />
    </>
  );
}

/** DTF UV: el transfer llega a la botella, se pega a la curva y se va el film. */
function DtfUV() {
  return (
    <>
      <rect x={100} y={12} width={40} height={16} rx={4} />
      <rect x={90} y={30} width={60} height={118} rx={18} />
      <line x1={102} y1={50} x2={102} y2={126} strokeWidth={3} opacity={0.25} />
      <g className="d-pegado">
        <circle cx={120} cy={90} r={17} fill={AMARILLO} stroke="none" />
        <path d="M120 81 l8 14 h-16 z" fill={TINTA} stroke="none" />
        <rect className="d-film" x={97} y={67} width={46} height={46} rx={6} strokeWidth={2} strokeDasharray="5 4" opacity={0.7} />
      </g>
    </>
  );
}

export function Pictograma({ id, uid, className }: { id: string; uid: string; className?: string }) {
  const dibujos: Record<string, ReactNode> = {
    serigrafia: <Serigrafia />,
    tampografia: <Tampografia />,
    "gran-formato": <GranFormato />,
    "offset-digital": <OffsetDigital uid={uid} />,
    sublimacion: <Sublimacion />,
    bordado: <Bordado uid={uid} />,
    "grabado-laser": <GrabadoLaser />,
    "impresion-uv": <ImpresionUV />,
    "dtf-uv": <DtfUV />,
  };
  const dibujo = dibujos[id];
  if (!dibujo) return null;
  return (
    <Svg id={id} className={className}>
      {dibujo}
    </Svg>
  );
}
