import Titular from "@/components/Titular";
import AnimarAlVer from "@/components/tecnicas/AnimarAlVer";
import TarjetaTecnica from "@/components/tecnicas/TarjetaTecnica";
import { TECNICAS } from "@/data/nosotros";
import { cn, textoWeb } from "@/lib/utils";

/**
 * "Técnicas de personalización." (Nosotros y Cómo pedir).
 *
 * - Nosotros (variante "tarjetas", Nachi 01/12/2026): sobre tinta con texto
 *   crema, nueve tarjetas con su pictograma, nombre y una línea. Grilla de 3 x 3
 *   desde tablet y carrusel con snap en el celular (asoma la siguiente). La
 *   única animación es la de cada pictograma al entrar en pantalla.
 * - Cómo pedir (variante "pastillas"): los nombres en pastillas, sobre crema
 *   suave, como antes.
 *
 * El titular deja lugar arriba para el header: lo apunta el link "Nueve
 * técnicas" de Cómo trabajamos (#tecnicas).
 */
export default function Tecnicas({
  tituloClassName = "text-[clamp(1.9rem,4vw,3.25rem)]",
  variante = "pastillas",
}: {
  tituloClassName?: string;
  variante?: "pastillas" | "tarjetas";
}) {
  const tarjetas = variante === "tarjetas";
  return (
    <section
      aria-labelledby="tecnicas"
      className={cn("py-20 md:py-28", tarjetas ? "overflow-hidden bg-ow-black text-ow-paper" : "bg-ow-paper-soft")}
    >
      <div className="container-ow">
        <Titular id="tecnicas" className={cn("scroll-mt-28", tituloClassName)}>
          {TECNICAS.titulo}
        </Titular>
        <p className={cn("mt-5 max-w-xl text-lg", tarjetas ? "text-ow-paper/75" : "text-ow-black/80")}>
          {textoWeb(TECNICAS.bajada)}
        </p>

        {tarjetas ? (
          <AnimarAlVer etiqueta="Técnicas de personalización" className="mt-12">
            {TECNICAS.lista.map((t, i) => (
              <TarjetaTecnica key={t.id} tecnica={t} orden={i % 3} uid={`tecnica-${t.id}`} />
            ))}
          </AnimarAlVer>
        ) : (
          <ul className="mt-10 flex flex-wrap gap-3">
            {TECNICAS.lista.map((t) => (
              <li
                key={t.id}
                className="rounded-full border-2 border-ow-black px-5 py-2.5 font-display text-sm font-bold md:text-base"
              >
                {t.nombre}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
