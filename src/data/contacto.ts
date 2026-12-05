/**
 * Textos de /contacto. Fuente: ../Web OW/03-CONTENIDO-PAGINAS.md y el prompt
 * 10 de Nachi (01/12/2026). Lo que está entre [corchetes] falta confirmar.
 * Lo marcado con ✏️ es borrador de Claude para que Nachi corrija.
 */
export const CONTACTO = {
  h1: "Contanos tu proyecto.",
  texto: "Escribinos por WhatsApp y te responde nuestro asesor de ventas.",
  boton: "Escribinos por WhatsApp",
  /** ✏️ Título de la tarjeta de WhatsApp (el camino principal). */
  whatsappTitulo: "Por WhatsApp.",
  datosTitulo: "Qué datos pasar.",
  datos: [
    "Qué producto o servicio",
    "Cantidad aproximada",
    "Fecha en que lo necesitás",
    "Tu logo",
    "La localidad de entrega",
  ],
  horarioTitulo: "Horario de atención",
  // Confirmados por Nachi el 01/12/2026 (sin tarjetas).
  horario: "Lunes a viernes, de 9 a 19 h.",
  pagosTitulo: "Formas de pago",
  // Sin Mercado Pago ni criptomonedas, y "dólares" en vez de "moneda extranjera" (Nachi, 03/12/2026).
  pagos: "Transferencia, efectivo y dólares.",
  instagramTitulo: "Instagram",
  mailTitulo: "Mail",
  /** Formulario de mail (el camino alternativo). Ver src/lib/contacto.ts y /api/contacto. */
  formulario: {
    /** ✏️ */
    titulo: "Por mail.",
    /** ✏️ */
    texto: "Si preferís el mail, completá el formulario y te respondemos ahí.",
    /** ✏️ */
    obligatorios: "Los datos con * son obligatorios.",
    /** ✏️ Rótulos de los campos. */
    rotulos: {
      nombre: "Nombre",
      empresa: "Empresa",
      mail: "Mail",
      telefono: "Teléfono",
      producto: "Qué producto o servicio",
      cantidad: "Cantidad aproximada",
      fecha: "Para cuándo lo necesitás",
      mensaje: "Mensaje",
      link: "Link a tus archivos",
    },
    /** ✏️ */
    ayudaFecha: "Ej.: 15 de diciembre",
    ayudaLink: "Opcional: Drive, WeTransfer o similar, si tus archivos pesan más de 4 MB.",
    archivosTitulo: "Archivos",
    ayudaArchivos: "Hasta 3 archivos y 4 MB en total: PDF, AI, EPS, SVG, CDR, PNG, JPG, WEBP o ZIP.",
    sumarArchivos: "Sumar archivos",
    quitarArchivo: "Quitar",
    boton: "Enviar consulta",
    enviando: "Enviando…",
    // Texto de Nachi (prompt 10).
    privacidad: "Usamos tus datos solo para responder tu consulta.",
    /** ✏️ Lo que se ve después de enviar, en la misma página. */
    graciasTitulo: "Recibimos tu consulta.",
    graciasTexto: "Te respondemos por mail a la brevedad.",
    otraConsulta: "Mandar otra consulta",
    /** ✏️ Si no se pudo enviar: la alternativa es WhatsApp. */
    error: "No pudimos mandar tu consulta. Probá de nuevo en un rato o escribinos por WhatsApp.",
  },
  seo: {
    titulo: "Contacto",
    descripcion:
      "Escribinos por WhatsApp y contanos tu proyecto. Buenos Aires · Envíos a toda la Argentina.",
  },
};
