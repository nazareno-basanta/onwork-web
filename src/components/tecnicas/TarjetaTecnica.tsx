import { Pictograma } from "@/components/tecnicas/Pictogramas";
import type { TECNICAS } from "@/data/nosotros";
import { textoWeb } from "@/lib/utils";

type Tecnica = (typeof TECNICAS)["lista"][number];

/**
 * Tarjeta de una técnica (Nosotros, sobre tinta): el pictograma arriba, el
 * nombre y una línea. (Sin fotos de stock: Nachi eligió solo el pictograma,
 * 01/12/2026.)
 * orden: posición en la fila, para que los pictogramas de una fila arranquen
 * uno después del otro.
 */
export default function TarjetaTecnica({ tecnica, orden, uid }: { tecnica: Tecnica; orden: number; uid: string }) {
  return (
    <li
      className="flex flex-col rounded-3xl border-2 border-ow-paper/15 p-2.5"
      style={{ "--i": orden } as React.CSSProperties}
    >
      {/* Desde tablet el panel es más bajo (2:1): con 3:2 las tres filas ocupaban
          casi dos pantallas (crítica del 01/12/2026). El dibujo se achica sin deformarse. */}
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-ow-paper/[0.06] text-ow-paper md:aspect-[2/1]">
        <Pictograma id={tecnica.id} uid={uid} className="absolute inset-0 size-full p-3" />
      </div>
      <h3 className="mt-5 px-3 font-display text-xl leading-tight font-extrabold text-ow-paper">{tecnica.nombre}</h3>
      <p className="mt-2 px-3 pb-4 leading-relaxed text-ow-paper/75">{textoWeb(tecnica.texto)}</p>
    </li>
  );
}
