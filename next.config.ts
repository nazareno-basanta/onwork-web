import { existsSync } from "node:fs";
import { join } from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

// Slugs de los catálogos (los mismos de src/data/catalogos.ts). El PDF de
// cada uno va en public/catalogos/<slug>.pdf.
const CATALOGOS = ["drinkware", "escritura", "cuadernos", "oficina", "marroquineria", "paraguas", "cintas", "llaveros"];

// Qué PDF están subidos: la web muestra el botón "Descargar catálogo PDF"
// solo en esos. Se revisa al publicar (y al arrancar npm run dev).
const CATALOGOS_PDF = CATALOGOS.filter((slug) => existsSync(join(process.cwd(), "public", "catalogos", `${slug}.pdf`)));

// Dominio final: el mismo que SITE.url en src/lib/site.ts (este archivo no
// puede importarlo, por eso se repite). Si cambia, cambiarlo en los dos.
const DOMINIO = "https://onwork.com.ar";

const nextConfig: NextConfig = {
  env: { CATALOGOS_PDF: CATALOGOS_PDF.join(",") },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Cada PDF le dice a Google cuál es su página (la del catálogo), así no
  // compiten entre sí. Verificar después de publicar con:
  // curl -I https://onwork.com.ar/catalogos/drinkware.pdf
  //
  // Además, la dirección de Vercel (onwork-web.vercel.app y las vistas previas
  // *.vercel.app) le pide a Google que no la indexe: si no, duplicaría todo el
  // sitio. En onwork.com.ar no aparece. Verificar con:
  // curl -I -H "Host: onwork-web.vercel.app" http://localhost:3000/
  async headers() {
    return [
      ...CATALOGOS_PDF.map((slug) => ({
        source: `/catalogos/${slug}.pdf`,
        headers: [{ key: "Link", value: `<${DOMINIO}/catalogos/${slug}>; rel="canonical"` }],
      })),
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "(?:.+\\.)?vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },

  // Redirecciones permanentes desde las URLs de la web de Wix (y desde
  // /merchandising, que ahora es el Inicio). Lista armada con
  // ../Web OW/04-SEO-Y-REDIRECCIONES.md y el sitemap de Wix del 30/10/2026
  // (pages-sitemap.xml y store-products-sitemap.xml).
  // /nosotros y /contacto mantienen la misma ruta.
  // Revisado otra vez el 3/11/2026: el sitemap de Wix no sumó páginas, y
  // "Identificadores", "Uso deportivo" y "Turismo" son solo títulos sobre
  // imágenes en la home de Wix, sin página propia: no hay nada que redirigir.
  async redirects() {
    const a = (destination: string, ...sources: string[]) =>
      sources.map((source) => ({ source, destination, permanent: true }));

    return [
      // Pedidos reales se unió a Ideas (12/11/2026): la lista de pedidos es
      // /ideas con el filtro puesto. Cada pedido sigue en /pedidos/<cliente>.
      { source: "/pedidos", destination: "/ideas?ver=pedidos", permanent: true },
      // /ideas/autores no tiene página propia (cada autor sí): lleva a las notas.
      { source: "/ideas/autores", destination: "/ideas", permanent: true },
      // Paraguas pasó a nombres de aves (catálogo del 24/11/2026): cada página
      // de producto cambió de dirección. La vieja lleva a la nueva.
      ...(
        [
          ["paraguas-ejecutivo-de-madera", "hornero"],
          ["paraguas-ejecutivo-con-mango-de-goma", "cardenal"],
          ["paraguas-ejecutivo-con-mango-plastico", "calandria"],
          ["paraguas-plegable-con-mosqueton", "benteveo"],
          ["paraguas-compacto-automatico", "zorzal"],
          ["paraguas-mini-manual", "chingolo"],
          ["paraguas-plegable-con-estuche", "colibri"],
          ["paraguas-invertido", "tero"],
          ["paraguas-automatico-con-mango-soft", "jilguero"],
          ["paraguas-golf-automatico", "condor"],
          ["paraguas-golf-automatico-metalico", "halcon"],
          ["paraguas-golf-antiviento", "albatros"],
          ["paraguas-golf-manual", "petrel"],
          ["paraguas-golf-manual-con-mango-soft", "gaviota"],
          ["paraguas-golf-con-mango-de-foam", "chaja"],
        ] as const
      ).map(([viejo, nuevo]) => ({
        source: `/catalogos/paraguas/${viejo}`,
        destination: `/catalogos/paraguas/${nuevo}`,
        permanent: true,
      })),
      // Colón Tarjetero pasó a llamarse San Miguel (catálogo de Oficina del 30/11/2026).
      { source: "/catalogos/oficina/colon-tarjetero", destination: "/catalogos/oficina/san-miguel", permanent: true },
      // Drinkware del 03/12/2026: la Ushuaia Matte se unificó con la Ushuaia y
      // Recoleta con Manija pasó a llamarse Colegiales.
      { source: "/catalogos/drinkware/ushuaia-matte", destination: "/catalogos/drinkware/ushuaia", permanent: true },
      { source: "/catalogos/drinkware/recoleta-con-manija", destination: "/catalogos/drinkware/colegiales", permanent: true },
      ...a("/", "/merchandising", "/banners-vinilos", "/folletos-imanes"),
      ...a(
        "/catalogos/oficina",
        "/escritorio",
        "/oficina",
        "/calendarios",
        "/utiles",
        "/relojes",
        "/art-culo-ecol-gicos-de-escritorio",
      ),
      ...a(
        "/catalogos/escritura",
        "/escritura",
        "/lapices",
        "/boligrafos-plasticos",
        "/boligrafos-metalicos",
        "/resaltadores",
        "/art-culos-ecol-gicos-de-escritura",
      ),
      ...a(
        "/catalogos/drinkware",
        "/gastronomia",
        "/mates-y-equipo",
        "/termicos",
        "/vasos-y-copas",
        "/servicio-de-mesa",
      ),
      ...a("/catalogos/cuadernos", "/anotadores-ecologicos"),
      ...a("/catalogos/marroquineria", "/tiempo-libre-y-outdoor"),
      ...a("/catalogos/llaveros", "/llaveros", "/automovilytransporte"),
      ...a(
        "/catalogos",
        "/catalogo",
        "/textil",
        "/especiales-textil",
        "/remeras-buzos-camperas",
        "/buzos-y-camperas",
        "/delantales",
        "/gorras",
        "/usocotidiano",
        "/uso-cotidiano",
        "/vuelta-a-clases",
        "/ecologicos",
        "/bolsas-ecologicas",
        "/tecnologia",
        "/cargadores",
        "/pendrives",
        "/accesorioscelulares",
        "/parlantes-y-auriculares",
        "/herramientas",
        "/hogar-y-outdoor",
        "/material-presentacion",
        "/product-page/:slug*",
      ),
    ];
  },
};

// Textos de las notas de Ideas (src/data/ideas/*.mdx), escritos en Markdown.
// remark-gfm suma las tablas (Markdown no las trae de base). Con Turbopack,
// los plugins se nombran como texto.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-gfm"] },
});

export default withMDX(nextConfig);
