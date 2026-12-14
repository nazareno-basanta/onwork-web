/**
 * Notas de Ideas (/ideas): guías, ideas por ocasión y "cómo elegir".
 *
 * Cada nota tiene dos partes:
 *   1. Sus datos, acá abajo: título, respuesta corta, autor, fechas, textos
 *      para Google, productos del kit y preguntas.
 *   2. Su texto, en src/data/ideas/<slug>.mdx, escrito en Markdown
 *      (## para subtítulos, - o 1. para listas, | para tablas).
 *
 * Cómo sumar una nota:
 *   1. Copiá el bloque de una nota de abajo y cambiá el slug y los datos.
 *   2. Creá src/data/ideas/<slug>.mdx, con el mismo slug.
 *   3. Con borrador: true se ve en npm run dev y no en la web publicada.
 *      Para publicarla, borrá esa línea y completá las fechas. npm test avisa
 *      si quedó algún [marcador] o falta algo.
 *
 * Reglas (skills on-work-seo y seo-geo-aeo):
 *   - Una pregunta, una nota: no respondas lo mismo en dos notas.
 *   - respuesta: 40-60 palabras que respondan el título solas y nombren a
 *     On Work. Es lo que Google y las IA citan.
 *   - En el texto, cada subtítulo (##) es una pregunta y el primer párrafo de
 *     abajo la responde.
 *   - Sin "mejor" ni "mejores": "ideas", "cómo elegir", "qué conviene".
 *   - Quién firma: ver src/data/autores.ts.
 */
import type { AutorId } from "./autores";
import type { Pregunta } from "./preguntas";

export type TipoIdea = "guia" | "ideas" | "como-elegir";

/** Cómo se nombra cada tipo de nota en la web. */
export const TIPOS: Record<TipoIdea, string> = {
  guia: "Guía",
  ideas: "Ideas",
  "como-elegir": "Cómo elegir",
};

export type Idea = {
  /** La dirección: /ideas/<slug>. En minúscula, con guiones. No se cambia una vez publicada. */
  slug: string;
  tipo: TipoIdea;
  autor: AutorId;
  /** true: se ve en npm run dev y no en la web publicada. */
  borrador?: boolean;
  /** Año-mes-día. Obligatorias para publicar. */
  publicado?: string;
  /** Cada vez que cambies algo importante del texto. Se muestra en la nota. */
  actualizado?: string;
  /** Titular de la nota (h1): la pregunta o el tema. */
  titulo: string;
  /** Debajo del titular: 40-60 palabras que respondan el título. */
  respuesta: string;
  /** Lo que muestra Google: título sin punto final (~50-60 caracteres) y descripción (~150-160). */
  seo: { titulo: string; descripcion: string };
  /** Códigos OW de los productos del kit: se suman todos al presupuesto con un clic. */
  productos?: string[];
  /** Slugs de los catálogos relacionados (src/data/catalogos.ts). */
  catalogos?: string[];
  /** Slug de un pedido real del tema (src/data/pedidos.ts), si hay. */
  pedido?: string;
  /**
   * Foto de portada de la nota en /ideas: una de las fotos de su pedido real
   * (la ruta, como figura en src/data/pedidos.ts). Sin esto va la segunda foto
   * del pedido (la primera ya es la portada de la tarjeta del pedido), o la
   * primera si tiene una sola. Sin pedido, o si esa foto ya la usa otra
   * tarjeta de la lista, la tarjeta va clara, con la respuesta.
   */
  portada?: string;
  /** 2 o 3 preguntas propias del tema, que no repitan las generales. */
  preguntas?: Pregunta[];
  /** Titular del cierre en tinta ("Tu marca, en cada ___."). Sin esto, va el general. */
  cierre?: string;
};

export const IDEAS: Idea[] = [
  {
    // Texto de Claude con la respuesta de la skill on-work-seo, los pasos de
    // "Cómo pedir" y los tipos de producto de los catálogos; aprobado por Nachi.
    slug: "que-poner-en-un-kit-de-bienvenida",
    tipo: "ideas",
    autor: "nazareno-basanta",
    publicado: "2026-11-10",
    actualizado: "2026-11-10",
    titulo: "¿Qué poner en un kit de bienvenida?",
    respuesta:
      "Lo habitual es combinar algo para el escritorio, algo para tomar y algo para llevar: por ejemplo cuaderno, lapicera, botella o mate y una mochila o bolsa. En On Work armamos el kit con los productos que mejor representen a tu marca, para que quien llega se sienta parte del equipo desde el primer día.",
    seo: {
      titulo: "Qué poner en un kit de bienvenida: ideas 2027",
      descripcion:
        "Qué poner en un kit de bienvenida para tu equipo: algo para el escritorio, algo para tomar y algo para llevar, con tu marca en cada producto.",
    },
    // Uno para el escritorio (anotador y lapicera), uno para tomar y uno para llevar: cambialos si querés.
    productos: ["OW-CUA-25", "OW-ESC-01", "OW-DRK-23", "OW-MAR-01"],
    catalogos: ["cuadernos", "escritura", "drinkware", "marroquineria"],
    preguntas: [
      {
        pregunta: "¿Cuántos productos lleva un kit?",
        respuesta:
          "No hay una cantidad fija. Con tres piezas, una para el escritorio, una para tomar y una para llevar, el kit ya acompaña todo el día. Si querés sumar más, armalo con los productos de los catálogos y te asesoramos.",
      },
      {
        pregunta: "¿Sirve el mismo kit para clientes?",
        respuesta:
          "Sí. La misma combinación funciona como regalo para clientes o proveedores: cambian la cantidad y, si querés, las piezas. Contanos para quién es y te ayudamos a elegir.",
      },
    ],
  },
  {
    // Sale del carrusel de Instagram "¿Por qué tu marca necesita un set matero?"
    // (26/10/2026), con los textos del posteo y los datos del catálogo
    // Drinkware; aprobado por Nachi.
    slug: "set-matero-con-tu-marca",
    tipo: "como-elegir",
    autor: "sergio-basanta",
    publicado: "2026-11-10",
    actualizado: "2026-11-10",
    titulo: "¿Por qué tu marca necesita un set matero?",
    respuesta:
      "Porque el mate se comparte todos los días: en la oficina, en la ruta o en casa, pasa de mano en mano y tu marca va con él. Un set matero de On Work junta mate, bombilla, termo y matera, cada pieza con tu marca, y si la acción es compartida, entran las dos marcas.",
    seo: {
      titulo: "Set matero con tu marca: qué lleva y por qué funciona",
      descripcion:
        "Por qué un set matero funciona como regalo de empresa, qué piezas lleva y cómo va tu marca en el mate, la bombilla, el termo y la matera.",
    },
    // Parecidos al set del posteo (mate vasito, bombilla, termo con media manija y matera): cambialos si querés.
    productos: ["OW-DRK-04", "OW-DRK-15", "OW-DRK-18", "OW-DRK-07"],
    catalogos: ["drinkware"],
    // El pedido real de Casa Fernandes: se ve en la nota cuando la sección Pedidos reales ya salió.
    pedido: "casa-fernandes",
    preguntas: [
      {
        pregunta: "¿Puedo elegir las piezas del set?",
        respuesta:
          "Sí. Podés armarlo con el mate, el termo y la matera del catálogo Drinkware que elijas, o pedirnos algo que no esté: lo buscamos para tu marca. Sumá las piezas a tu presupuesto y mandalo por WhatsApp.",
      },
      {
        pregunta: "¿Puede ir otra marca además de la nuestra?",
        respuesta:
          "Sí. En las acciones compartidas, cada pieza del set lleva las dos marcas. Mandanos los dos logos por WhatsApp y te mostramos cómo quedan antes de producir.",
      },
    ],
    cierre: "Tu marca, en cada ronda.",
  },
  {
    // Sale del carrusel de Instagram de Las Grutas en la FIT: el dato del
    // estudio ASI 2026, "se vea, se use y se recuerde" y el kit de Emprotur.
    slug: "merchandising-para-un-stand",
    tipo: "ideas",
    autor: "nazareno-basanta",
    publicado: "2026-11-11",
    actualizado: "2026-11-11",
    titulo: "¿Qué merchandising conviene llevar a un stand?",
    respuesta:
      "Lo que conviene llevar a un stand es lo que la gente usa después de la feria: una bolsa de tela, una botella, una gorra o una lapicera. En On Work armamos kits así para ferias y eventos, con un solo diseño en cada pieza, para que tu marca se vea en el stand, se use y se recuerde.",
    seo: {
      titulo: "Merchandising para un stand: qué conviene llevar a una feria",
      descripcion:
        "Qué merchandising llevar a un stand para que tu marca se vea, se use y se recuerde: productos que se usan después de la feria, con un solo diseño en cada pieza.",
    },
    // Una mochila, una botella y una lapicera del catálogo, como las del kit de Emprotur: cambialos si querés.
    // (03/12/2026: la botella era la Ushuaia Matte, que ahora es parte de la Ushuaia.)
    productos: ["OW-MAR-03", "OW-DRK-23", "OW-ESC-02"],
    catalogos: ["marroquineria", "drinkware", "escritura", "cintas"],
    pedido: "emprotur-fit",
    preguntas: [
      {
        pregunta: "¿Sirve para eventos que no son ferias?",
        respuesta:
          "Sí. El mismo criterio sirve para congresos, lanzamientos, aperturas o acciones en la calle: elegí productos que se usen después del evento y repetí tu marca en cada uno. Contanos qué evento tenés en camino y te asesoramos.",
      },
      {
        pregunta: "¿Conviene usar el mismo diseño en todas las piezas?",
        respuesta:
          "Sí: un diseño que se repite en cada pieza hace que la marca se reconozca en todo lo que alguien se lleva. Lo adaptamos a cada producto y a cada técnica para que se vea bien en todos.",
      },
    ],
    cierre: "Tu marca, en cada stand.",
  },
  {
    // Texto de Claude (11/11/2026) con la lista de técnicas de Nosotros, los
    // tres pedidos reales, "Cómo mandarnos tu logo" y qué técnica conviene
    // para cada producto según Nachi; aprobado por Nachi.
    slug: "tecnicas-de-personalizacion",
    tipo: "guia",
    autor: "sergio-basanta",
    publicado: "2026-11-11",
    actualizado: "2026-11-11",
    titulo: "¿Qué técnica conviene para personalizar cada producto?",
    respuesta:
      "Depende del material, de la forma del producto y del diseño de tu logo. En On Work empezamos con serigrafía y fuimos sumando técnicas: hoy trabajamos también con tampografía, sublimación, bordado, grabado láser, impresión UV y DTF UV, entre otras, y elegimos la que mejor se adapta a cada pieza.",
    seo: {
      titulo: "Serigrafía, sublimación, bordado o láser: cuál conviene",
      descripcion:
        "Qué es cada técnica de personalización, de la serigrafía al grabado láser, y cómo elegir la que conviene según el material, la forma y el diseño de tu logo.",
    },
    // Sin portada propia: las dos fotos de Emprotur ya son la tarjeta del
    // pedido y la nota del stand, así que en /ideas va clara, con la respuesta.
    pedido: "emprotur-fit",
    preguntas: [
      {
        pregunta: "¿Tengo que elegir yo la técnica?",
        respuesta:
          "No. Contanos qué producto querés y cómo es tu logo, y te recomendamos la técnica. Antes de producir te mostramos la prueba con tu marca en el producto.",
      },
      {
        pregunta: "¿En qué formato mando mi logo?",
        respuesta:
          "Mejor en vector: .AI, .EPS, .PDF o .SVG. Si no lo tenés, mandalo en .PNG o .JPG en alta resolución. Si hace falta, adaptamos tu logo.",
      },
    ],
    cierre: "Tu marca, en cada detalle.",
  },
  {
    // Sale del carrusel de Instagram "Kit EINDE" (14/12/2026): el dato del
    // estudio ASI 2026 y la idea de "un solo idioma" en cada pieza del kit.
    // Sin pedido: las fotos son de EINDE y no se usan en la web sin su OK
    // (mismo criterio que con Casa Fernandes). Borrador para revisión.
    slug: "kit-para-un-congreso",
    tipo: "ideas",
    autor: "nazareno-basanta",
    publicado: "2026-12-14",
    actualizado: "2026-12-14",
    titulo: "¿Qué tiene que llevar un kit para un congreso?",
    respuesta:
      "Un kit para un congreso necesita lo que se usa desde la primera charla: un cuaderno para anotar, una lapicera y algo para llevarlo todo, como una bolsa o una mochila. En On Work armamos el kit con tu marca y la del evento, para que acompañe cada charla y se recuerde después.",
    seo: {
      titulo: "Qué llevar en un kit para un congreso o evento",
      descripcion:
        "Qué tiene que llevar un kit para un congreso o evento profesional: cuaderno, lapicera y una bolsa o mochila, todo con tu marca y la del evento.",
    },
    // Cuaderno, lapicera y una mochila económica para llevarlo todo: cambialos si querés.
    productos: ["OW-CUA-25", "OW-ESC-01", "OW-MAR-11"],
    catalogos: ["cuadernos", "escritura", "marroquineria", "cintas"],
    preguntas: [
      {
        pregunta: "¿El kit puede llevar el logo del evento y el de mi marca?",
        respuesta:
          "Sí. Si el kit es para un evento compartido, como un congreso con auspiciantes, cada pieza puede llevar los dos logos. Mandanos ambos por WhatsApp y te mostramos cómo quedan antes de producir.",
      },
      {
        pregunta: "¿El cuaderno y la lapicera se pueden usar después del congreso?",
        respuesta:
          "Sí, y conviene que así sea: lo que se usa después de las charlas sigue mostrando tu marca. Por eso funcionan mejor que algo que se descarta ese mismo día.",
      },
    ],
    cierre: "Tu marca, en cada charla.",
  },
  {
    // Sale del carrusel de Instagram "Indumentaria 9-12" (9/12/2026): el dato
    // de Coventry University 2026 y el de VistaPrint 2025. Los clientes del
    // posteo no se nombran (son pedidos reales, sin OK para la web). Sin
    // productos ni catálogo: todavía no hay un catálogo de indumentaria.
    // Borrador para revisión.
    slug: "uniformes-con-tu-marca",
    tipo: "ideas",
    autor: "nazareno-basanta",
    publicado: "2026-12-14",
    actualizado: "2026-12-14",
    titulo: "¿Por qué tu staff tiene que llevar tu marca?",
    respuesta:
      "Porque el cliente reconoce tu negocio por cómo se viste tu equipo, antes incluso de hablar con alguien. Una chomba, una gorra o un delantal con tu logo hacen que te encuentren rápido y transmiten profesionalismo. En On Work vestimos equipos completos, del mismo color y diseño que el resto de tu marca.",
    seo: {
      titulo: "Por qué tu staff tiene que llevar tu marca",
      descripcion:
        "Por qué conviene que tu staff lleve tu marca: te reconocen antes de hablar y asocian tu negocio con profesionalismo. Chombas, gorras y delantales con tu logo.",
    },
    preguntas: [
      {
        pregunta: "¿Qué piezas se usan para vestir un equipo?",
        respuesta:
          "Las más pedidas son chomba o remera, gorra y delantal, según el rubro: en gastronomía suele sumarse el delantal, y en oficinas alcanza con la chomba. Contanos tu rubro y te asesoramos sobre qué piezas conviene vestir.",
      },
      {
        pregunta: "¿Se puede vestir a todo el equipo con el mismo diseño?",
        respuesta:
          "Sí, y es lo que más conviene: un mismo diseño y los mismos colores en cada prenda hacen que el cliente reconozca a cualquiera del equipo, sin importar la prenda que tenga puesta.",
      },
    ],
    cierre: "Tu marca, en cada uniforme.",
  },
];

/** Las notas que están en la web publicada. */
export const IDEAS_PUBLICADAS = IDEAS.filter((idea) => !idea.borrador);

/** Mientras no haya ninguna publicada, Ideas no aparece en el menú, el pie ni el sitemap. */
export const HAY_IDEAS = IDEAS_PUBLICADAS.length > 0;

/** Las que tienen página: en npm run dev, todas (también los borradores); en la web publicada, solo las publicadas. */
export const IDEAS_VISIBLES = process.env.NODE_ENV === "production" ? IDEAS_PUBLICADAS : IDEAS;

/** Las notas que nombran un catálogo (para "Ideas para elegir." en la página del catálogo). */
export const ideasDeCatalogo = (catalogo: string) => IDEAS_VISIBLES.filter((i) => i.catalogos?.includes(catalogo));

/**
 * Textos de /ideas, la lista de notas. Borrador de Claude (10/11/2026), para
 * revisar.
 */
export const IDEAS_INDICE = {
  h1: "Ideas para tu marca.",
  // Aprobada por Nachi (12/11/2026), ahora que Ideas junta las notas y los
  // pedidos: une las dos bajadas que ya estaban. Antes decía solo
  // "Guías para elegir productos, técnicas y kits según la ocasión y quién los va a usar."
  bajada:
    "Guías para elegir productos, técnicas y kits según la ocasión y quién los va a usar. Y pedidos reales: así se ve la marca de nuestros clientes en cada producto.",
  vacio: "[Ideas: publicá al menos una nota (en src/data/ideas.ts, borrá borrador: true)]",
  borrador: "Borrador",
  /** Filtros de la lista, que junta notas y pedidos reales (Nachi, 12/11/2026). */
  filtros: { todo: "Todo", notas: "Notas", pedidos: "Pedidos reales" },
  /** ✏️ Borrador de Claude (12/11/2026): solo lo leen los lectores de pantalla. */
  filtrar: "Qué mostrar",
  /**
   * ✏️ Borrador de Claude (12/11/2026): marca las notas en la lista, como
   * "Pedido real" marca los pedidos ("Nota · Sergio Basanta"). Reemplaza al
   * tipo (Guía, Ideas…), que en la lista confundía; el tipo sigue en cada nota.
   */
  etiqueta: "Nota",
  // Aprobados por Nachi (12/11/2026) para sumar los pedidos, en la línea de
  // la bajada. Antes: "Ideas y guías de merchandising para empresas" y
  // "Guías para elegir merchandising con el logo de tu marca: qué poner en un
  // kit, qué técnica conviene y qué regalar en cada ocasión."
  seo: {
    titulo: "Ideas, guías y pedidos reales de merchandising",
    descripcion:
      "Guías para elegir merchandising con el logo de tu marca según la ocasión, y pedidos reales: así se ve la marca de nuestros clientes en cada producto.",
  },
};

/**
 * Textos fijos de la página de cada nota. Borrador de Claude (10/11/2026),
 * para revisar.
 */
export const IDEAS_PAGINA = {
  migas: "Ideas",
  por: "Por",
  actualizado: "Actualizado el",
  borrador: "Borrador: esta nota se ve acá y no en la web publicada.",
  kit: {
    titulo: "Armá este kit.",
    sumar: "Sumar el kit al presupuesto",
    /** Completa el aviso "Sumaste … al presupuesto.". */
    aviso: (n: number) => (n === 1 ? "el producto que faltaba del kit" : `los ${n} productos del kit`),
    enTuPresupuesto: "El kit está en tu presupuesto",
  },
  verCatalogo: (catalogo: string) => `Catálogo ${catalogo}`,
  pedido: "Así se ve en un pedido real.",
  /** Botón de WhatsApp junto al pedido, en la compu. Mismo texto que en el resto del sitio. */
  botonWhatsApp: "Escribinos por WhatsApp",
  /**
   * Cuando la nota no tiene productos ni pedido (sin catálogo propio
   * todavía, como indumentaria): CTA directo a WhatsApp en vez de "Armá
   * este kit.". Borrador de Claude (14/12/2026): revisar el texto.
   */
  sinKit: { titulo: "Contanos qué necesitás." },
  /** Titular del bloque de notas en la página de cada catálogo. */
  relacionadas: "Ideas para elegir.",
  verTodas: "Ver todas las ideas",
};
