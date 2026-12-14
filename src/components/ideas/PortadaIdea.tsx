import Image from "next/image";
import { Diana } from "@/components/Formas";
import { aTarjeta, type Producto } from "@/data/productos";
import { tituloProducto } from "@/lib/seoProducto";
import { cn } from "@/lib/utils";

/**
 * Portada de una nota, arriba del texto (propuesta del 14/12/2026, aprobada
 * por Nachi): al lado de la diana de la marca —grande, cortada por el borde,
 * el mismo lenguaje de Cierre, not-found y contacto— van las fotos reales de
 * hasta dos productos del kit. Sin productos, la diana ocupa todo el ancho:
 * no se inventa una foto que no existe.
 */
export default function PortadaIdea({ productos }: { productos: Producto[] }) {
  const fotos = productos.slice(0, 2);
  const conFotos = fotos.length > 0;
  return (
    <div
      className={cn(
        "grid gap-3",
        // Con fotos, una altura fija: así la diana y las fotos se reparten la
        // misma altura sin que el grid colapse (pasaba con "sm:grid-rows-2"
        // y altura automática: sin ningún ítem que ocupe una sola fila, cada
        // fila medía 0). Sin fotos, la tarjeta sola mantiene su proporción.
        conFotos && "sm:h-[26rem] sm:grid-rows-2 sm:[grid-template-columns:1.3fr_1fr]",
      )}
    >
      <div
        className={cn(
          "relative isolate aspect-[16/10] overflow-hidden rounded-3xl bg-ow-black",
          conFotos && "sm:aspect-auto sm:row-span-2 sm:h-full",
        )}
      >
        <Diana className="absolute -right-[18%] -bottom-[22%] -z-10 aspect-square w-[85%] text-ow-yellow" />
      </div>
      {fotos.map((p) => (
        <div
          key={p.codigo}
          className={cn(
            "relative aspect-square overflow-hidden rounded-3xl bg-white shadow-apoyado",
            "sm:aspect-auto sm:h-full",
            fotos.length === 1 && "sm:row-span-2",
          )}
        >
          <Image
            src={p.fotos[0].chica}
            alt={tituloProducto(aTarjeta(p))}
            fill
            unoptimized
            className="object-contain p-[9%]"
          />
        </div>
      ))}
    </div>
  );
}
