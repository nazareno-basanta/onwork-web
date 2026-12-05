import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { Trio } from "@/components/Formas";
import Titular from "@/components/Titular";
import Cierre from "@/components/sections/Cierre";
import Clientes from "@/components/sections/Clientes";
import PedidosInicio from "@/components/sections/PedidosInicio";
import Tecnicas from "@/components/sections/Tecnicas";
import TextoMarcado from "@/components/TextoMarcado";
import { NOSOTROS, QUE_HACEMOS_NOSOTROS, VALORES } from "@/data/nosotros";
import { HAY_PEDIDOS } from "@/data/pedidos";
import { SERVICIOS } from "@/data/servicios";
import { URL_PEDIDOS } from "@/lib/site";
import { btn } from "@/lib/ui";
import { textoWeb } from "@/lib/utils";

export const metadata: Metadata = {
  title: NOSOTROS.seo.titulo,
  description: NOSOTROS.seo.descripcion,
  alternates: { canonical: "/nosotros" },
  openGraph: { url: "/nosotros" },
};

const tituloSeccion = "text-[clamp(1.9rem,4vw,3.25rem)]";

export default function NosotrosPage() {
  return (
    <>
      <section className="pt-10 pb-20 md:pt-14 md:pb-28">
        <div className="container-ow">
          <Breadcrumb items={[{ label: "Nosotros", href: "/nosotros" }]} />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
            <Titular as="h1" className="text-[clamp(2.4rem,6.4vw,5.25rem)]">
              {NOSOTROS.h1}
            </Titular>
            <div>
              <Trio className="h-9 w-auto" />
              <p className="subrayado-grueso mt-6 font-display text-xl leading-snug font-bold md:text-2xl">
                <TextoMarcado texto={NOSOTROS.bajada} />
              </p>
              <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ow-black/80">
                <TextoMarcado texto={NOSOTROS.historia} />
              </p>
              {/* Una acción tranquila en la apertura (crítica del 01/12/2026): antes,
                  el primer botón a los catálogos quedaba después de las técnicas. */}
              <Link href="/catalogos" className={`${btn.line} mt-8`}>
                {QUE_HACEMOS_NOSOTROS.botonCatalogos}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Fondos: crema (apertura y valores), Técnicas en tinta, crema, pedidos en
          crema suave, marcas y el cierre en tinta. Los pedidos reales y las
          marcas van al final, justo antes de "Contanos tu proyecto" (Nachi,
          04/12/2026; antes iban después de la apertura). */}
      <section aria-labelledby="valores" className="py-20 md:py-28">
        <div className="container-ow">
          <Titular id="valores" className={tituloSeccion}>
            {VALORES.titulo}
          </Titular>
          <ul className="mt-12 grid border-t-2 border-ow-black md:grid-cols-2 md:gap-x-12">
            {/* En la web publicada, solo los valores con el texto confirmado (sin [marcador]). */}
            {VALORES.items.filter((v) => textoWeb(v.texto)).map((v) => (
              <li key={v.titulo} className="border-b-2 border-ow-black py-7">
                <h3 className="font-display text-xl font-bold md:text-2xl">{v.titulo}</h3>
                <p className="mt-2 max-w-md text-ow-black/80">
                  <TextoMarcado texto={v.texto} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Tecnicas tituloClassName={tituloSeccion} variante="tarjetas" />

      <section aria-labelledby="que-hacemos-nosotros" className="py-20 md:py-28">
        <div className="container-ow grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div>
            {/* En la compu, el titular y los botones quedan fijos mientras se recorre la lista (como en el Inicio). */}
            <div className="lg:sticky lg:top-28">
              <Titular id="que-hacemos-nosotros" className={tituloSeccion}>
                {QUE_HACEMOS_NOSOTROS.titulo}
              </Titular>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/catalogos" className={btn.black}>
                  {QUE_HACEMOS_NOSOTROS.botonCatalogos}
                </Link>
                {HAY_PEDIDOS && (
                  <Link href={URL_PEDIDOS} className={btn.line}>
                    {QUE_HACEMOS_NOSOTROS.botonPedidos}
                  </Link>
                )}
              </div>
            </div>
          </div>
          <ul className="border-t-2 border-ow-black">
            {SERVICIOS.map((s) => (
              <li key={s.id} className="border-b-2 border-ow-black py-6">
                <h3 className="font-display text-xl font-bold">{s.titulo}</h3>
                <p className="mt-1.5 text-ow-black/80">{textoWeb(s.texto)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <PedidosInicio className="bg-ow-paper-soft py-20 md:py-28" tituloClassName={tituloSeccion} />

      <Clientes />

      <Cierre />
    </>
  );
}
