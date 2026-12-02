import Link from "next/link";
import TarjetaPedido from "@/components/TarjetaPedido";
import Titular from "@/components/Titular";
import CardsCarousel from "@/components/ui/CardsCarousel";
import { PEDIDOS_INICIO } from "@/data/inicio";
import { PEDIDOS_VISIBLES } from "@/data/pedidos";
import { URL_PEDIDOS } from "@/lib/site";
import { btn } from "@/lib/ui";
import { cn, textoWeb } from "@/lib/utils";

/**
 * Pedidos reales en carrusel (3 a 6). Si todavía no hay pedidos cargados en
 * src/data/pedidos.ts, la sección no se muestra: no se inventan.
 * Va en el Inicio y, desde el 01/12/2026, también en Nosotros, después de la
 * apertura (crítica: la página afirmaba sin mostrar nada comprobable). Ahí
 * toma la escala de titulares y el fondo de Nosotros.
 */
export default function PedidosInicio({
  className = "py-24 md:py-32",
  tituloClassName = "text-[clamp(2.1rem,4.8vw,4rem)]",
}: {
  /** Espacio y fondo de la sección. */
  className?: string;
  tituloClassName?: string;
}) {
  if (PEDIDOS_VISIBLES.length === 0) return null;

  return (
    <section aria-labelledby="pedidos-inicio" className={cn("overflow-hidden", className)}>
      <div className="container-ow">
        <div className="max-w-3xl">
          <Titular id="pedidos-inicio" className={tituloClassName}>
            {PEDIDOS_INICIO.titulo}
          </Titular>
          <p className="mt-6 text-lg text-ow-black/80">{textoWeb(PEDIDOS_INICIO.bajada)}</p>
        </div>
        <div className="mt-12">
          <CardsCarousel label="Pedidos reales">
            {PEDIDOS_VISIBLES.slice(0, 6).map((p) => (
              <TarjetaPedido key={p.slug} pedido={p} />
            ))}
          </CardsCarousel>
        </div>
        <Link href={URL_PEDIDOS} className={`${btn.line} mt-10`}>
          {PEDIDOS_INICIO.boton}
        </Link>
      </div>
    </section>
  );
}
