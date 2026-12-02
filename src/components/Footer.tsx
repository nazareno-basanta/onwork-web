import Image from "next/image";
import Link from "next/link";
import { CATALOGOS } from "@/data/catalogos";
import { COMO_PEDIR } from "@/data/inicio";
import { NAV, SITE, whatsappUrl, MENSAJE_GENERAL } from "@/lib/site";
import Icon from "./Icon";

// Los mismos links del menú principal, sin Inicio ni Catálogos (que tiene su
// columna), y "Cómo pedir" después de Nosotros (no está en el menú).
const ON_WORK = NAV.filter((item) => item.href !== "/" && item.href !== "/catalogos").flatMap((item) =>
  item.href === "/nosotros" ? [item, { href: "/como-pedir", label: COMO_PEDIR.pie }] : [item],
);

// Pie más legible (Nachi, 01/12/2026), con los tamaños de DESIGN.md: links y
// datos en body (16 px) en el celular y body-lead (18 px) en la compu, en
// blanco, cada uno con 44 px de alto para el dedo; los títulos de columna en
// 16 px, negrita y amarillo (sobre tinta pasa el contraste, 9,7:1), para que
// se distingan de los links sin competir.
const link =
  "inline-flex min-h-11 items-center rounded-sm text-base leading-snug transition-colors duration-300 hover:text-ow-yellow md:text-lg";
const tituloColumna = "font-display text-base font-bold text-ow-yellow";
const lista = "mt-3 space-y-1";

/** Pie de todas las páginas: wordmark blanco sobre tinta (nunca el isotipo). */
export default function Footer() {
  return (
    <footer className="bg-ow-black text-white">
      <div className="container-ow grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.8fr_1.3fr] lg:py-20">
        <div>
          <Link href="/" aria-label="On Work, ir al inicio" className="inline-flex min-h-11 items-center rounded-sm">
            <Image
              src="/brand/wordmark-onwork-blanco.svg"
              alt="On Work"
              width={698}
              height={111}
              className="h-8 w-auto"
            />
          </Link>
        </div>

        <nav aria-labelledby="pie-catalogos">
          <h2 id="pie-catalogos" className={tituloColumna}>
            Catálogos
          </h2>
          <ul className={lista}>
            {CATALOGOS.map((c) => (
              <li key={c.slug}>
                <Link href={`/catalogos/${c.slug}`} className={link}>
                  {c.titulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="pie-onwork">
          <h2 id="pie-onwork" className={tituloColumna}>
            On Work
          </h2>
          <ul className={lista}>
            {ON_WORK.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={tituloColumna}>Contacto</h2>
          <ul className={lista}>
            <li>
              <a
                href={whatsappUrl(MENSAJE_GENERAL)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${link} gap-2`}
              >
                <Icon name="whatsapp" size={20} />
                {/* El número nunca se corta: si no entra, baja entero. */}
                <span>
                  WhatsApp <span className="whitespace-nowrap">{SITE.whatsappVisible}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.mail}`} className={`${link} gap-2`}>
                <Icon name="mail" size={20} />
                {SITE.mail}
              </a>
            </li>
            <li>
              <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={`${link} gap-2`}>
                <Icon name="instagram" size={20} />
                {SITE.instagramUsuario}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* En el celular, la última línea deja lugar a la derecha para los botones
          flotantes de Instagram y WhatsApp, que si no la tapan al final de la página. */}
      <div className="border-t border-white/15">
        <div className="container-ow">
          <p className="py-6 text-base leading-relaxed text-white/70 max-md:pr-20">
            {SITE.ubicacion} · Desde 1990
          </p>
        </div>
      </div>
    </footer>
  );
}
