"use client";

import { usePathname } from "next/navigation";
import { useMensajePagina } from "@/lib/mensajePagina";
import { SITE, whatsappUrl } from "@/lib/site";
import { usePresupuesto } from "@/lib/usePresupuesto";
import { cn } from "@/lib/utils";
import Icon from "./Icon";
import { useBarraPresupuesto } from "./presupuesto/BarraPresupuesto";

/**
 * Botón flotante de WhatsApp, fijo abajo a la derecha. Es un link simple a
 * wa.me (sin widget de chat, que pesa y empeora la velocidad).
 * En el celular, en los catálogos, lo reemplaza la barra del presupuesto
 * mientras haya productos sumados. En /presupuesto con productos no aparece:
 * la página ya tiene su botón para enviar.
 * Manda el mensaje de la página (en un producto, "…sobre el producto …"), o
 * el general donde no hay uno propio (ver lib/mensajePagina).
 *
 * Arriba, el de Instagram (Nachi, 01/12/2026): mismo tamaño y mismo borde, en
 * crema con el ícono en tinta, para que WhatsApp (amarillo) siga siendo el
 * principal. Los dos se esconden juntos donde se escondía el de WhatsApp y,
 * en el celular, en /contacto (Nachi, 02/12/2026): ahí la página ya tiene la
 * tarjeta de WhatsApp y la de Instagram, y los botones tapaban el formulario.
 */
const circulo =
  "grid size-14 place-items-center rounded-full border-2 border-ow-black text-ow-black transition-transform duration-300 ease-ow hover:-translate-y-1";

export default function WhatsAppFloat() {
  const barra = useBarraPresupuesto();
  const pathname = usePathname();
  const { lineas } = usePresupuesto();
  const mensaje = useMensajePagina();
  if (pathname === "/presupuesto" && lineas.length > 0) return null;

  return (
    <div
      className={cn(
        "fixed right-4 bottom-4 z-40 flex flex-col items-center gap-3 md:right-6 md:bottom-6",
        barra && "max-lg:hidden",
        pathname === "/contacto" && "max-md:hidden",
      )}
    >
      <a
        href={SITE.instagram}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Instagram de On Work (${SITE.instagramUsuario})`}
        className={cn(circulo, "bg-ow-paper")}
      >
        <Icon name="instagram" size={24} />
      </a>
      <a
        href={whatsappUrl(mensaje)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
        className={cn(circulo, "bg-ow-yellow")}
      >
        <Icon name="whatsapp" size={26} />
      </a>
    </div>
  );
}
