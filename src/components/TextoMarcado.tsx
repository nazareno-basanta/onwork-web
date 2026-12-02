import Link from "next/link";
import SubrayadoAlVer from "@/components/SubrayadoAlVer";
import { partesMarcadas } from "@/lib/marcado";
import { cn, textoWeb } from "@/lib/utils";

/**
 * Dibuja un texto de src/data/ con sus resaltes (ver lib/marcado.ts):
 * **negrita** en ExtraBold y tinta plena, ==subrayado== amarillo que se dibuja
 * al verse y [link](#ancla). Como textoWeb: sin viudas y, en la web publicada,
 * nada si el texto tiene un [marcador] pendiente.
 * Sobre fondo oscuro, pasar claseNegrita (por ejemplo, "text-ow-paper").
 * El subrayado es fino; si el párrafo va en negrita, sumarle la clase
 * "subrayado-grueso" (ver globals.css).
 */
export default function TextoMarcado({ texto, claseNegrita = "text-ow-black" }: { texto: string; claseNegrita?: string }) {
  const limpio = textoWeb(texto);
  if (!limpio) return null;
  return partesMarcadas(limpio).map((p, i) => {
    if (p.tipo === "negrita") {
      return (
        <strong key={i} className={cn("font-extrabold", claseNegrita)}>
          {p.texto}
        </strong>
      );
    }
    if (p.tipo === "subrayado") {
      return (
        <SubrayadoAlVer key={i} orden={p.orden}>
          {p.texto}
        </SubrayadoAlVer>
      );
    }
    if (p.tipo === "link") {
      return (
        // El estilo de link de los textos del sitio: negrita, subrayado amarillo de
        // 2 px separado de la letra y tinta al pasar el mouse. Así no se confunde
        // con el ==subrayado== (fino, pegado a la base y del color del párrafo).
        <Link
          key={i}
          href={p.href}
          className={cn(
            "rounded-sm font-bold underline decoration-ow-yellow decoration-2 underline-offset-4 transition-[text-decoration-color] duration-200 hover:decoration-ow-black",
            claseNegrita,
          )}
        >
          {p.texto}
        </Link>
      );
    }
    return p.texto;
  });
}
