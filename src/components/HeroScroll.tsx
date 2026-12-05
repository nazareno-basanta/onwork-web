"use client";

/**
 * Hero del Inicio: "dar en el blanco" con el scroll.
 *
 * Arranca centrado: el titular, el isotipo original de On Work (la diana con
 * el signo), sin ningún agregado, con el carrusel de productos destacados que
 * pasa por detrás (CarruselHero), y los dos botones: "Ver catálogos" (el
 * principal, en amarillo) y "Conocenos". (Diseño "Soportes" de Nachi.)
 *
 * Al bajar, los productos se abren hacia los costados y se van; la pantalla
 * queda fija: el isotipo crece, viaja al centro y se entra en el punto
 * amarillo, que llena la pantalla. Adentro aparece "Tu marca, en cada ___." y
 * desde ahí las palabras pasan solas (por tiempo, no por scroll): la primera
 * se deja leer y después van cada vez más rápido hasta "detalle", que se
 * marca con un golpe y una onda circular. (Nachi, 16/11/2026: la primera
 * palabra arranca más rápido y la onda final es circular, no el filete del
 * globo. Las Flechas de la marca que entraban debajo de la frase se sacaron
 * el mismo día, y el scroll volvió al largo que tenía antes de ellas.)
 *
 * Con menos movimiento no hay scroll fijo: todo queda quieto y la frase va
 * debajo, en una franja amarilla, ya en "detalle".
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, type MotionValue, useMotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import CarruselHero, { type ProductoHero } from "@/components/CarruselHero";
import Icon from "@/components/Icon";
import { ISO_ARO, ISO_CAJA, ISO_PUNTO, ISO_SIGNO } from "@/components/Isotipo";
import RotatingText from "@/components/ui/RotatingText";
import { FRASE_ROTATIVA, HERO } from "@/data/inicio";
import { btn } from "@/lib/ui";
import { useMenosMovimiento } from "@/lib/useMenosMovimiento";
import { sinViuda } from "@/lib/utils";

// Tramos del scroll, medidos en vh de scroll mientras el hero queda fijo. El
// hero mide RECORRIDO + 100vh. El isotipo crece en unos 120vh, la frase entra
// y después queda fija mientras las palabras pasan solas: el hero se suelta
// recién ahí (Nachi, 16/11/2026: estuvo en 200 para hacerles lugar a las
// flechas; sin ellas vuelve a 183 — si el final queda apretado o con mucho
// aire, es RECORRIDO el número a tocar).
const RECORRIDO = 183;
const vh = (a: number, b: number): [number, number] => [a / RECORRIDO, b / RECORRIDO];
const ABRIR = vh(0, 12.6); // las tarjetas del carrusel se abren y se van
const TEXTO = vh(4, 29); // el titular y los botones se apagan
const ZOOM = vh(8, 126);
const CENTRADO = vh(8, 92);
const FRASE = vh(126, 143); // de 143 a 183 la frase queda fija

/**
 * Ritmo de las palabras, en milisegundos: la primera ("evento") queda 500 ms
 * para que se lea la frase entera; después cada una dura menos que la
 * anterior, de 700 a 110 ms, hasta caer en "detalle" (Nachi, 16/11/2026: la
 * primera palabra pedía 1400 ms, la quiso más rápida; 03/12/2026: de 900 a
 * 500 ms).
 */
const PRIMERA = 500;
const LENTA = 700;
const RAPIDA = 110;
const espera = (i: number, ultima: number) =>
  i === 0 ? PRIMERA : LENTA * (RAPIDA / LENTA) ** ((i - 1) / Math.max(1, ultima - 2));

const tramo = (v: number, [a, b]: [number, number]) => Math.min(1, Math.max(0, (v - a) / (b - a)));

/** El isotipo original (paths del archivo de marca, sin cambios). */
function Isotipo() {
  return (
    <>
      <path d={ISO_ARO} fill="var(--ow-black)" />
      <path d={ISO_SIGNO} fill="var(--ow-yellow)" />
    </>
  );
}

/**
 * Juego de pesos del titular (Nachi, 6/11/2026): "Merchandising" en
 * ExtraBold, "que hace que" en Medium, "tu marca" en Bold itálica y "se vea",
 * "se use" y "se recuerde" (con lo que va entre ellas) en Black, sin itálica.
 * Si una frase no está en el titular, se saltea.
 */
const DESTACADOS = [
  { frase: "Merchandising", clase: "font-extrabold" },
  { frase: "tu marca", clase: "font-bold italic" },
];
const PESO_FRASES = "font-black";
/** Lo que no es una frase marcada: liviano antes de los verbos, Black desde "se vea". */
const PESO_ANTES = "font-medium";

/**
 * Titular: "se vea", "se use" y "se recuerde" se subrayan solos con la barra
 * amarilla al cargar, una tras otra (clase .subrayado en globals.css).
 */
function TitularHero() {
  const { titulo, subrayados } = HERO;
  const texto = sinViuda(titulo.slice(0, -1));
  // Todas las frases marcadas, en el orden del titular.
  const marcas = [
    ...DESTACADOS.map((d) => ({ ...d, i: -1 })),
    ...subrayados.map((frase, i) => ({ frase, clase: PESO_FRASES, i })),
  ];
  const partes: React.ReactNode[] = [];
  let resto = texto;
  let peso = PESO_ANTES;
  for (const m of marcas) {
    // sinViuda pudo unir las dos últimas palabras con un espacio duro.
    const buscada = resto.includes(m.frase) ? m.frase : m.frase.replace(" ", " ");
    const j = resto.indexOf(buscada);
    if (j === -1) continue;
    partes.push(
      <span key={`antes-${m.frase}`} className={peso}>
        {resto.slice(0, j)}
      </span>,
    );
    partes.push(
      m.i >= 0 ? (
        <span key={m.frase} className={`subrayado ${m.clase}`} style={{ "--i": m.i } as React.CSSProperties}>
          {buscada}
        </span>
      ) : (
        <span key={m.frase} className={m.clase}>
          {buscada}
        </span>
      ),
    );
    if (m.i >= 0) peso = PESO_FRASES;
    resto = resto.slice(j + buscada.length);
  }

  return (
    <h1 className="max-w-6xl font-display text-[clamp(2rem,5.4vw,5.5rem)] leading-[0.98] font-extrabold tracking-tight">
      {partes}
      <span className={peso}>
        {resto}
        <span className="text-ow-yellow">{titulo.slice(-1)}</span>
      </span>
    </h1>
  );
}

/** El isotipo en reposo (también es lo que se ve antes de que cargue el JavaScript). */
function IsotipoReposo({ oculto, refCaja }: { oculto?: boolean; refCaja?: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={refCaja}
      viewBox={`${ISO_CAJA.x} ${ISO_CAJA.y} ${ISO_CAJA.w} ${ISO_CAJA.h}`}
      role="img"
      aria-label="Isotipo de On Work"
      className="h-[clamp(7.5rem,22vh,12rem)] w-auto"
      style={{ visibility: oculto ? "hidden" : "visible" }}
    >
      <Isotipo />
    </svg>
  );
}

function Escena({
  isotipo,
  opacidad,
  apagado = false,
  productos,
  progreso,
  abreHasta,
  quieto,
}: {
  isotipo: React.ReactNode;
  opacidad?: MotionValue<number>;
  /** El titular y los botones ya se apagaron con el scroll: quedan inertes (el teclado no los toca). */
  apagado?: boolean;
  productos: ProductoHero[];
  progreso?: MotionValue<number>;
  abreHasta?: number;
  quieto?: boolean;
}) {
  return (
    <div className="container-ow relative z-10 flex h-full flex-col items-center justify-center gap-[clamp(2rem,5vh,3.5rem)] py-8 text-center md:py-12">
      <motion.div style={opacidad ? { opacity: opacidad } : undefined} inert={apagado} className="relative z-10">
        <TitularHero />
      </motion.div>
      {/* El carrusel pasa por detrás del isotipo; abajo deja lugar para los nombres de los productos. */}
      <div className="relative sm:mb-8 lg:mb-10">
        <CarruselHero productos={productos} progreso={progreso} abreHasta={abreHasta} quieto={quieto} />
        <div className="relative">{isotipo}</div>
      </div>
      {/* "Ver catálogos" es la acción principal (amarillo, más grande); "Conocenos", la segunda. */}
      <motion.div
        style={opacidad ? { opacity: opacidad } : undefined}
        inert={apagado}
        className="relative z-10 flex flex-wrap justify-center gap-3"
      >
        <Link href="/catalogos" className={`${btn.yellow} !min-h-14 !px-8 !text-base`}>
          {HERO.botonCatalogos}
          <Icon name="flecha-derecha" size={20} />
        </Link>
        <Link href="/nosotros" className={`${btn.line} !min-h-14 !px-8 !text-base`}>
          {HERO.botonConocenos}
        </Link>
      </motion.div>
    </div>
  );
}

/**
 * ronda: cada vez que las palabras vuelven a arrancar, la palabra se arma de
 * nuevo (sin animar la salida de la anterior), así "evento" ya está ahí
 * cuando la frase aparece.
 */
function Frase({ indice, final, ronda = 0 }: { indice: number; final: boolean; ronda?: number }) {
  const reduce = useMenosMovimiento();
  const { inicio, palabras } = FRASE_ROTATIVA;
  // Cuanto más rápido pasan, más corta es la animación de cada letra (si no,
  // se pisan). "detalle" entra con el tiempo de siempre.
  const duracion = final ? 0.5 : Math.min(0.5, Math.max(0.14, (espera(indice, palabras.length - 1) / 1000) * 1.2));
  return (
    <p className="text-center font-display text-[clamp(2.2rem,7vw,6.5rem)] leading-[1.02] font-extrabold tracking-tight text-ow-black">
      <span className="sr-only">
        {inicio} {palabras.join(", ")}.
      </span>
      <span aria-hidden>
        {inicio}
        {/* La palabra va siempre en su propia línea: la frase no salta al cambiar. */}
        <br />
        <motion.span
          className="relative inline-block"
          animate={final && !reduce ? { scale: [1.22, 0.96, 1], rotate: [-3, 1, 0] } : { scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Al llegar a "detalle": una onda circular (Nachi, 16/11/2026: antes
              calcaba la forma rectangular del globo; ahora es una onda redonda,
              como una piedra que cae). */}
          {final &&
            !reduce &&
            [0, 0.15].map((d) => (
              <motion.span
                key={d}
                className="absolute inset-0 -m-[0.3em] rounded-full border-[0.06em] border-ow-black"
                initial={{ scale: 0.6, opacity: 0.7 }}
                animate={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] }}
              />
            ))}
          <RotatingText
            key={ronda}
            index={indice}
            words={palabras}
            duration={duracion}
            className="rounded-[0.16em] bg-ow-black px-[0.16em] pb-[0.04em] align-bottom text-ow-yellow"
          />
        </motion.span>
        .
      </span>
    </p>
  );
}

type Geo = { ox: number; oy: number; sx: number; sy: number; k: number; maxEscala: number };

export default function HeroScroll({ productos }: { productos: ProductoHero[] }) {
  const reduce = useMenosMovimiento();
  const contRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cajaRef = useRef<SVGSVGElement>(null);
  const grupoRef = useRef<SVGGElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const ultima = FRASE_ROTATIVA.palabras.length - 1;
  // La frase arranca en "detalle" y pasa a "evento" recién cuando empieza a
  // aparecer (Nachi, 03/12/2026: en un celular que ahorraba batería las
  // animaciones no corrían y la frase quedaba en la primera palabra). Si las
  // palabras no llegan a pasar, se lee igual la frase final.
  const [indice, setIndice] = useState(ultima);
  const [ronda, setRonda] = useState(0);

  // Dónde está el punto amarillo en la pantalla, la escala del isotipo en
  // reposo y cuánto tiene que crecer el punto para cubrir hasta las esquinas.
  useEffect(() => {
    if (reduce) return;
    const medir = () => {
      const st = stageRef.current;
      const caja = cajaRef.current;
      if (!st || !caja) return;
      const s = st.getBoundingClientRect();
      const c = caja.getBoundingClientRect();
      const k = c.width / ISO_CAJA.w;
      const lejos = Math.hypot(s.width / 2, s.height / 2);
      setGeo({
        ox: c.left - s.left + (ISO_PUNTO.x - ISO_CAJA.x) * k,
        oy: c.top - s.top + (ISO_PUNTO.y - ISO_CAJA.y) * k,
        sx: s.width / 2,
        sy: s.height / 2,
        k,
        maxEscala: (lejos / (ISO_PUNTO.r * k)) * 1.08,
      });
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts?.ready.then(medir);
    return () => ro.disconnect();
  }, [reduce]);

  // Con menos movimiento no hay hero fijo (contRef no se usa): sin target, para que motion no lo busque.
  const { scrollYProgress: p } = useScroll({ target: reduce ? undefined : contRef, offset: ["start start", "end end"] });
  const ox = useMotionValue(0);
  const oy = useMotionValue(0);
  const sx = useMotionValue(0);
  const sy = useMotionValue(0);
  const k = useMotionValue(1);
  const maxEscala = useMotionValue(1);
  useEffect(() => {
    if (!geo) return;
    ox.set(geo.ox);
    oy.set(geo.oy);
    sx.set(geo.sx);
    sy.set(geo.sy);
    k.set(geo.k);
    maxEscala.set(geo.maxEscala);
  }, [geo, ox, oy, sx, sy, k, maxEscala]);

  // Mientras crece, el isotipo viaja al centro de la pantalla.
  const viaje = (v: number) => 1 - (1 - tramo(v, CENTRADO)) ** 3;
  const cx = useTransform([p, ox, sx], ([v, a, b]: number[]) => a + (b - a) * viaje(v));
  const cy = useTransform([p, oy, sy], ([v, a, b]: number[]) => a + (b - a) * viaje(v));
  // Crece lento al principio y acelera: se siente como "entrar" en la diana.
  const escala = useTransform([p, maxEscala], ([v, max]: number[]) => 1 + (max - 1) * tramo(v, ZOOM) ** 3);
  const transform = useTransform(
    [cx, cy, escala, k],
    ([x, y, s, kk]: number[]) => `translate(${x} ${y}) scale(${kk * s}) translate(${-ISO_PUNTO.x} ${-ISO_PUNTO.y})`,
  );
  const aplicar = (t: string) => grupoRef.current?.setAttribute("transform", t);
  useMotionValueEvent(transform, "change", aplicar);
  useEffect(() => {
    if (geo) aplicar(transform.get());
  });

  const textoOpacidad = useTransform(p, TEXTO, [1, 0]);
  // Apagados (casi invisibles y tapados por el header), "Ver catálogos" y
  // "Conocenos" no reciben el foco: si no, volviendo con Shift+Tab el foco
  // caía en botones que no se ven.
  const [apagado, setApagado] = useState(false);
  useMotionValueEvent(textoOpacidad, "change", (v) => setApagado(v < 0.05));
  const fraseOpacidad = useTransform(p, FRASE, [0, 1]);
  const fraseY = useTransform(p, FRASE, [36, 0]);

  // Las palabras arrancan solas cuando empieza a entrar la frase. Si se vuelve
  // a subir hasta la diana, se reinician para que se vean de nuevo (con un
  // margen, para que no se corte por un scroll chiquito justo en el borde).
  const [andando, setAndando] = useState(false);
  useMotionValueEvent(p, "change", (v) => {
    if (!andando && v >= FRASE[0]) {
      setAndando(true);
      setIndice(0);
      setRonda((r) => r + 1);
    }
    if (andando && v < FRASE[0] - 0.05) {
      setAndando(false);
      setIndice(ultima);
      setRonda((r) => r + 1);
    }
  });
  useEffect(() => {
    if (!andando) return;
    const relojes: number[] = [];
    let t = 0;
    for (let i = 1; i <= ultima; i++) {
      t += espera(i - 1, ultima);
      relojes.push(window.setTimeout(() => setIndice(i), t));
    }
    return () => relojes.forEach((r) => window.clearTimeout(r));
  }, [andando, ultima]);

  if (reduce) {
    return (
      <>
        <section className="min-h-[calc(100svh-4rem)] overflow-hidden">
          <Escena isotipo={<IsotipoReposo />} productos={productos} quieto />
        </section>
        <section className="bg-ow-yellow py-24">
          <div className="container-ow">
            <Frase indice={ultima} final={false} />
          </div>
        </section>
      </>
    );
  }

  return (
    <section ref={contRef} className="relative" style={{ height: `${RECORRIDO + 100}vh` }}>
      <div ref={stageRef} className="sticky top-16 h-[calc(100svh-4rem)] overflow-hidden">
        <Escena
          opacidad={textoOpacidad}
          apagado={apagado}
          isotipo={<IsotipoReposo oculto={!!geo} refCaja={cajaRef} />}
          productos={productos}
          progreso={p}
          abreHasta={ABRIR[1]}
        />

        {geo && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible" focusable="false">
            <g ref={grupoRef}>
              <Isotipo />
            </g>
          </svg>
        )}

        <motion.div
          style={{ opacity: fraseOpacidad, y: fraseY }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5"
        >
          <Frase indice={indice} final={andando && indice === ultima} ronda={ronda} />
        </motion.div>
      </div>
    </section>
  );
}
