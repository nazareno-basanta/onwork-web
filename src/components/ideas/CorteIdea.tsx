import Image from "next/image";
import { Diana } from "@/components/Formas";
import { cn } from "@/lib/utils";

type FotoCorte = { src: string; alt: string; ambiente?: boolean };

/**
 * Corte entre dos subtítulos, dentro del texto de una nota (propuesta del
 * 14/12/2026, aprobada por Nachi): una foto más chica que la portada, para
 * que un texto largo respire como una nota de actualidad.
 *
 * Una foto "ambiente" (de un pedido real, no de producto sobre blanco) va
 * grande, a todo el ancho del texto. Una de producto, o sin foto —la diana,
 * como en la portada—, queda chica y centrada: así nunca repite el tamaño
 * de la portada de la nota.
 */
export default function CorteIdea({ foto }: { foto?: FotoCorte }) {
  if (foto?.ambiente) {
    return (
      <div className="relative my-12 aspect-[16/9] overflow-hidden rounded-3xl">
        <Image src={foto.src} alt={foto.alt} fill unoptimized sizes="42rem" className="object-cover" />
      </div>
    );
  }
  return (
    <div
      className={cn(
        "relative isolate mx-auto my-12 aspect-square w-full max-w-xs overflow-hidden rounded-3xl",
        foto ? "bg-white shadow-apoyado" : "bg-ow-black",
      )}
    >
      {foto ? (
        <Image src={foto.src} alt={foto.alt} fill unoptimized sizes="20rem" className="object-contain p-[9%]" />
      ) : (
        <Diana className="absolute -right-[20%] -bottom-[24%] -z-10 aspect-square w-[80%] text-ow-yellow" />
      )}
    </div>
  );
}
