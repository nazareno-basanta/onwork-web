import type { Metadata } from "next";
import Breadcrumb from "@/components/Breadcrumb";
import { Diana } from "@/components/Formas";
import Icon, { type IconName } from "@/components/Icon";
import Titular from "@/components/Titular";
import WhatsAppLink from "@/components/WhatsAppLink";
import FormularioContacto from "@/components/contacto/FormularioContacto";
import Preguntas from "@/components/sections/Preguntas";
import { CONTACTO } from "@/data/contacto";
import { MENSAJE_GENERAL, SITE } from "@/lib/site";
import { textoWeb } from "@/lib/utils";

export const metadata: Metadata = {
  title: CONTACTO.seo.titulo,
  description: CONTACTO.seo.descripcion,
  alternates: { canonical: "/contacto" },
  openGraph: { url: "/contacto" },
};

const linkDato =
  "inline-flex min-h-11 items-center rounded-sm font-bold break-all underline decoration-ow-yellow decoration-2 underline-offset-[6px] hover:decoration-ow-black";

/**
 * /contacto (rediseño del prompt 10 de Nachi, 01/12/2026): dos caminos lado a
 * lado (WhatsApp, el principal, en amarillo; el formulario de mail, la
 * alternativa, en crema suave) y abajo los datos en tarjetas: horario, formas
 * de pago, Instagram y mail. En el celular: WhatsApp, el formulario y las
 * tarjetas, uno abajo del otro.
 */
export default function ContactoPage() {
  // En la web publicada, solo si están confirmados (sin [marcador]).
  const horario = textoWeb(CONTACTO.horario);
  const pagos = textoWeb(CONTACTO.pagos);

  const datos: { icono: IconName; titulo: string; contenido: React.ReactNode }[] = [
    ...(horario ? [{ icono: "reloj" as const, titulo: CONTACTO.horarioTitulo, contenido: <p>{horario}</p> }] : []),
    ...(pagos ? [{ icono: "billete" as const, titulo: CONTACTO.pagosTitulo, contenido: <p>{pagos}</p> }] : []),
    {
      icono: "instagram",
      titulo: CONTACTO.instagramTitulo,
      contenido: (
        <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className={linkDato}>
          {SITE.instagramUsuario}
        </a>
      ),
    },
    {
      icono: "mail",
      titulo: CONTACTO.mailTitulo,
      contenido: (
        <a href={`mailto:${SITE.mail}`} className={linkDato}>
          {SITE.mail}
        </a>
      ),
    },
  ];

  return (
    <>
      {/* overflow-x-clip (no overflow-hidden): recorta la diana de costado sin
          romper la tarjeta de WhatsApp fija (sticky) de la compu. */}
      <section className="relative isolate overflow-x-clip pt-10 pb-20 md:pt-14 md:pb-28">
        <Diana className="absolute top-24 -right-40 -z-10 hidden w-[32rem] text-ow-paper-soft lg:block" />
        <div className="container-ow">
          <Breadcrumb items={[{ label: "Contacto", href: "/contacto" }]} />
          <div className="mt-10 max-w-3xl">
            <Titular as="h1" className="text-[clamp(2.4rem,6.4vw,5.25rem)]">
              {CONTACTO.h1}
            </Titular>
            <p className="mt-7 text-lg leading-relaxed text-ow-black/80 md:text-xl">{textoWeb(CONTACTO.texto)}</p>
          </div>

          <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-6">
            {/* El camino principal: WhatsApp. En la compu queda fijo mientras se completa el formulario. */}
            <section aria-labelledby="contacto-whatsapp" className="rounded-3xl bg-ow-yellow p-7 md:p-10 lg:sticky lg:top-28">
              <Titular id="contacto-whatsapp" claseSigno="text-ow-black" className="text-[clamp(1.75rem,3vw,2.5rem)]">
                {CONTACTO.whatsappTitulo}
              </Titular>
              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
                <WhatsAppLink tone="blackOnYellow" message={MENSAJE_GENERAL} magnetic className="px-7 py-4 text-base">
                  {CONTACTO.boton}
                </WhatsAppLink>
                <p className="font-display text-lg font-bold tabular-nums">{SITE.whatsappVisible}</p>
              </div>
              <div className="mt-10 border-t-2 border-ow-black pt-8">
                <Titular as="h3" claseSigno="text-ow-black" className="text-xl">
                  {CONTACTO.datosTitulo}
                </Titular>
                <ul className="mt-4 space-y-2.5">
                  {CONTACTO.datos.map((d) => (
                    <li key={d} className="flex items-center gap-3">
                      <span aria-hidden className="size-2 shrink-0 rounded-full bg-ow-black" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* La alternativa: el formulario de mail. */}
            <section aria-labelledby="contacto-mail" className="rounded-3xl bg-ow-paper-soft p-7 md:p-10">
              <Titular id="contacto-mail" className="text-[clamp(1.75rem,3vw,2.5rem)]">
                {CONTACTO.formulario.titulo}
              </Titular>
              <p className="mt-4 max-w-xl text-ow-black/80">{textoWeb(CONTACTO.formulario.texto)}</p>
              <FormularioContacto />
            </section>
          </div>

          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4 lg:gap-6">
            {datos.map((d) => (
              <li key={d.titulo} className="rounded-3xl bg-ow-paper-soft p-7">
                <span className="grid size-11 place-items-center rounded-full bg-ow-yellow">
                  <Icon name={d.icono} size={20} />
                </span>
                <h2 className="mt-5 font-display text-lg font-bold">{d.titulo}</h2>
                <div className="mt-1.5 text-ow-black/80">{d.contenido}</div>
              </li>
            ))}
          </ul>
          <p className="mt-8 font-semibold text-ow-gray">{SITE.ubicacion}</p>
        </div>
      </section>

      <Preguntas className="bg-ow-paper-soft" />
    </>
  );
}
