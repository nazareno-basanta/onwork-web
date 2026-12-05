/**
 * Textos de /nosotros. Fuente: ../Web OW/03-CONTENIDO-PAGINAS.md y el prompt
 * 10 de Nachi (01/12/2026). Lo que está entre [corchetes] falta confirmar.
 *
 * Resaltes (ver src/lib/marcado.ts): **así** va en ExtraBold, ==así== lleva el
 * subrayado amarillo y [así](#ancla) es un link. Se pueden mover o sacar sin
 * tocar la página; como máximo tres o cuatro por párrafo.
 */
export const NOSOTROS = {
  h1: "Desde 1990, acompañando a cada marca.",
  bajada:
    "Hacemos que tu marca ==se vea, se use y se recuerde==: merchandising, indumentaria, cartelería y tarjetería para marcas de todos los tamaños.",
  historia:
    "On Work nació en **1990** de la mano de dos amigos que, al terminar el colegio secundario, ==eligieron emprender==. Comenzaron con un **taller de serigrafía** y fueron sumando técnicas, productos y servicios. Hoy es una empresa familiar que resuelve ==todo lo que gira en torno a la imagen de una marca==.",
  seo: {
    titulo: "Merchandising para marcas desde 1990",
    descripcion:
      "Desde 1990 acompañamos a marcas de todos los tamaños con merchandising, indumentaria, cartelería y tarjetería.",
  },
};

/**
 * Línea de tiempo: solo hitos confirmados. Mientras los intermedios sigan
 * entre corchetes, la página muestra la historia en texto y no la línea de
 * tiempo (ver ../Web OW/componentes/08-timeline-nosotros.md).
 */
export const HITOS = [
  { anio: "1990", texto: "Empezamos con serigrafía." },
  { anio: "[año]", texto: "[hito: técnica, servicio o cliente que marcó un cambio]" },
  { anio: "[año]", texto: "[hito]" },
  { anio: "2026", texto: "Catálogos propios en ocho líneas." },
];

/** Los cuatro de Nachi del 01/12/2026 ("Buen servicio" salió). */
export const VALORES = {
  titulo: "Cómo trabajamos.",
  items: [
    {
      titulo: "Servicio personalizado",
      texto: "Escuchamos lo que necesita tu marca y te acompañamos **desde la consulta hasta la entrega**.",
    },
    { titulo: "Resolvemos", texto: "Si el producto que necesitás no está en los catálogos, ==lo buscamos==." },
    {
      titulo: "Acompañamos con experiencia",
      // El prompt decía "Más de tres décadas…": va "Desde 1990" por la regla de marca (Nachi, 01/12/2026).
      texto: "Desde 1990 asesorando a marcas de todos los tamaños.",
    },
    {
      titulo: "Amplio repertorio de técnicas",
      // Sin "Nueve técnicas" (Nachi, 03/12/2026): son varias y se suman nuevas.
      texto: "Contamos con [varias técnicas](#tecnicas) y buscamos constantemente nuevas maneras de llevar tu marca a cualquier producto.",
    },
  ],
};

/**
 * Lista confirmada por Nachi el 5/11/2026 (el 11/11 salió "Pantografía": era
 * una confusión con la tampografía). Título, bajada y textos del 01/12/2026;
 * Nachi los corrige después si hace falta.
 *
 * En Nosotros cada técnica es una tarjeta con su pictograma propio (el id
 * elige el dibujo en components/tecnicas/Pictogramas.tsx). Sin fotos de
 * stock: Nachi eligió solo el pictograma (01/12/2026).
 */
export const TECNICAS: {
  titulo: string;
  bajada: string;
  lista: { id: string; nombre: string; texto: string }[];
} = {
  titulo: "Técnicas de personalización.",
  bajada: "Elegimos la técnica según el producto, el material y tu logo.",
  lista: [
    {
      id: "serigrafia",
      nombre: "Serigrafía",
      texto: "Tinta a través de una malla. Colores plenos para textiles, bolsas y grandes cantidades.",
    },
    {
      id: "tampografia",
      nombre: "Tampografía",
      texto: "Un tampón de silicona traslada la tinta a superficies chicas o curvas, como lapiceras y llaveros.",
    },
    {
      id: "gran-formato",
      nombre: "Impresión digital de gran formato",
      texto: "Banners, lonas, vinilos y cartelería a todo color.",
    },
    {
      id: "offset-digital",
      nombre: "Offset digital",
      texto: "Tarjetas, folletos y papelería impresos a todo color.",
    },
    // Sublimación y DTF textil en una tarjeta (Nachi, 04/12/2026: "armá un texto
    // teniendo ambas cosas"). Las dos son a todo color y con plancha; cambia
    // dónde van: la sublimación, en poliéster y tazas; el DTF, en cualquier tela.
    {
      id: "sublimacion",
      nombre: "Sublimación y DTF",
      texto:
        "Las dos, a todo color y con calor. La sublimación se funde con el poliéster y las tazas; el DTF es un transfer que va sobre algodón, poliéster y telas varias.",
    },
    { id: "bordado", nombre: "Bordado", texto: "Tu logo en hilo sobre gorras, chombas y uniformes." },
    {
      id: "grabado-laser",
      nombre: "Grabado láser",
      texto: "La marca queda grabada en metal, madera o cuero. No se borra.",
    },
    {
      id: "impresion-uv",
      nombre: "Impresión UV",
      texto: "Tinta curada con luz UV, a todo color directo sobre superficies rígidas.",
    },
    {
      id: "dtf-uv",
      nombre: "DTF UV",
      texto: "Un transfer impreso en UV que se adhiere a objetos curvos o irregulares, como botellas y termos.",
    },
  ],
};

export const QUE_HACEMOS_NOSOTROS = {
  titulo: "Qué hacemos.",
  botonCatalogos: "Ver catálogos",
  botonPedidos: "Ver pedidos reales",
};
