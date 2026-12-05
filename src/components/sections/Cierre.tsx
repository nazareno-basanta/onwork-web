import { Diana } from "@/components/Formas";
import Reveal from "@/components/Reveal";
import Titular from "@/components/Titular";
import WhatsAppLink from "@/components/WhatsAppLink";
import { CIERRE } from "@/data/inicio";
import { MensajeDePagina } from "@/lib/mensajePagina";
import { aSlug, textoWeb } from "@/lib/utils";

type Props = {
  titulo?: string;
  texto?: string;
  /** Mensaje de WhatsApp propio de la página. */
  mensaje?: string;
};

/**
 * Cierre de página en tinta: titular, una línea y el botón de WhatsApp con
 * efecto imán. La diana grande, cortada por el borde, es la única forma.
 * Si la página tiene su propio mensaje, lo anota también para el botón
 * flotante y "Escribinos" del header (ver lib/mensajePagina).
 */
export default function Cierre({ titulo = CIERRE.titulo, texto = CIERRE.texto, mensaje }: Props) {
  // El id sale del titular: Next guarda en la página (ocultas) las ya
  // visitadas, y con un id fijo había varios "cierre-titulo" a la vez.
  const idTitulo = `cierre-${aSlug(titulo)}`;
  return (
    <section
      aria-labelledby={idTitulo}
      className="relative isolate overflow-hidden bg-ow-black py-24 text-white md:py-32"
    >
      {mensaje && <MensajeDePagina mensaje={mensaje} />}
      {/* En el celular la diana pasaba por detrás del texto y del botón (crítica
          del 01/12/2026): ahí va en la esquina de abajo, medio afuera, en el aire
          que queda debajo del botón; en la tablet, igual (al costado tapaba el
          titular). En la compu (Nachi, 03/12/2026: medía casi lo mismo que la
          sección, quedaba pegada arriba y abajo, y el borde apenas la cortaba)
          es más alta que la sección y el borde derecho se lleva casi la mitad:
          un recorte decidido, siempre lejos del texto (por eso el titular se
          angosta en las pantallas chicas de compu y pasa a dos líneas). */}
      <Diana className="absolute -z-10 text-ow-yellow max-lg:-right-[38%] max-lg:bottom-0 max-lg:w-[64vw] max-lg:translate-y-[62%] lg:top-1/2 lg:right-0 lg:aspect-square lg:h-[135%] lg:w-auto lg:translate-x-[42%] lg:-translate-y-1/2" />
      <div className="container-ow">
        <Reveal>
          <Titular id={idTitulo} className="max-w-3xl text-[clamp(2.4rem,6.5vw,5.25rem)] lg:max-w-[min(48rem,calc(100vw-36rem))]">
            {titulo}
          </Titular>
          <p className="mt-6 max-w-lg text-lg text-white/75">{textoWeb(texto)}</p>
          <div className="mt-10">
            <WhatsAppLink tone="yellow" message={mensaje} magnetic className="px-8 py-4 text-base">
              {CIERRE.boton}
            </WhatsAppLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
