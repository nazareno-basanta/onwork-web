/**
 * Formulario de mail de /contacto (prompt 10 de Nachi, 01/12/2026): qué se
 * pide, cómo se valida y cómo se arma el mail. Lo usan el formulario (en el
 * navegador) y la ruta /api/contacto (en el servidor): las dos validan igual.
 * No se guarda nada: el mail sale y listo.
 */

export const CAMPOS = ["nombre", "empresa", "mail", "telefono", "producto", "cantidad", "fecha", "mensaje", "link"] as const;
export type Campo = (typeof CAMPOS)[number];
export type DatosContacto = Record<Campo, string>;
export type Errores = Partial<Record<Campo | "archivos", string>>;

/** Los que no pueden quedar vacíos. */
export const OBLIGATORIOS: readonly Campo[] = ["nombre", "mail", "producto", "mensaje"];

/** Largo máximo de cada campo (para que nadie mande una novela por el formulario). */
const LARGO_MAXIMO: Record<Campo, number> = {
  nombre: 120,
  empresa: 120,
  mail: 200,
  telefono: 40,
  producto: 200,
  cantidad: 80,
  fecha: 80,
  mensaje: 5000,
  link: 500,
};

/** Adjuntos: Vercel corta los pedidos a las funciones en 4,5 MB, así que 4 MB entre todos. */
export const MAX_ARCHIVOS = 3;
export const MAX_BYTES = 4 * 1024 * 1024;
export const EXTENSIONES = ["pdf", "ai", "eps", "svg", "cdr", "png", "jpg", "jpeg", "webp", "zip"] as const;
/** Para el selector de archivos del navegador. */
export const ACEPTA = EXTENSIONES.map((e) => `.${e}`).join(",");

/** Antispam: menos de 3 segundos entre que se abre el formulario y se manda es un robot. */
export const TIEMPO_MINIMO_MS = 3000;
/** Campo trampa, oculto para las personas: si viene con algo, es un robot. */
export const CAMPO_TRAMPA = "sitio_web";

export const MENSAJES_ERROR = {
  obligatorio: "Completá este dato.",
  mail: "Revisá el mail: tiene que ser como nombre@empresa.com.",
  link: "Pegá el link completo, que empiece con https://.",
  largo: "Es demasiado largo: acortalo un poco.",
  cantidadArchivos: `Podés sumar hasta ${MAX_ARCHIVOS} archivos.`,
  tipo: "Ese tipo de archivo no lo podemos recibir: mandalo en PDF, AI, EPS, SVG, CDR, PNG, JPG, WEBP o ZIP.",
  // Texto de Nachi (prompt 10).
  peso: "Si tus archivos pesan más, pegá un link de Drive o WeTransfer o mandalos por WhatsApp.",
};

const PATRON_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Revisa los campos. Devuelve un error por campo (vacío si está todo bien). */
export function validarCampos(datos: DatosContacto): Errores {
  const errores: Errores = {};
  for (const campo of CAMPOS) {
    const valor = (datos[campo] ?? "").trim();
    if (OBLIGATORIOS.includes(campo) && !valor) errores[campo] = MENSAJES_ERROR.obligatorio;
    else if (valor.length > LARGO_MAXIMO[campo]) errores[campo] = MENSAJES_ERROR.largo;
  }
  const mail = (datos.mail ?? "").trim();
  if (mail && !errores.mail && !PATRON_MAIL.test(mail)) errores.mail = MENSAJES_ERROR.mail;
  const link = (datos.link ?? "").trim();
  if (link && !errores.link && !/^https?:\/\/\S+\.\S+/.test(link)) errores.link = MENSAJES_ERROR.link;
  return errores;
}

/** La extensión de un nombre de archivo, en minúsculas ("Logo.PDF" → "pdf"). */
export function extension(nombre: string) {
  const punto = nombre.lastIndexOf(".");
  return punto < 0 ? "" : nombre.slice(punto + 1).toLowerCase();
}

/** Revisa los adjuntos (cantidad, tipo y peso total). Devuelve el error o null. */
export function validarArchivos(archivos: { name: string; size: number }[]): string | null {
  if (archivos.length > MAX_ARCHIVOS) return MENSAJES_ERROR.cantidadArchivos;
  if (archivos.some((a) => !(EXTENSIONES as readonly string[]).includes(extension(a.name)))) return MENSAJES_ERROR.tipo;
  if (archivos.reduce((total, a) => total + a.size, 0) > MAX_BYTES) return MENSAJES_ERROR.peso;
  return null;
}

/** "2,4 MB", "4 MB" o "850 KB", para mostrar el peso de cada archivo. */
export function pesoLegible(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "").replace(".", ",")} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const ROTULOS: Record<Campo, string> = {
  nombre: "Nombre",
  empresa: "Empresa",
  mail: "Mail",
  telefono: "Teléfono",
  producto: "Qué producto o servicio",
  cantidad: "Cantidad aproximada",
  fecha: "Para cuándo",
  mensaje: "Mensaje",
  link: "Link a archivos",
};

const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** El asunto del mail que le llega a On Work: "Consulta web · Nombre · Empresa" (sin empresa, sin el último tramo). */
export function asuntoConsulta(datos: DatosContacto) {
  return ["Consulta web", datos.nombre.trim(), datos.empresa.trim()].filter(Boolean).join(" · ");
}

/** El mail que le llega a On Work, en texto y en HTML, con todos los campos y los nombres de los adjuntos. */
export function mailConsulta(datos: DatosContacto, adjuntos: { name: string; size: number }[]) {
  const filas = CAMPOS.filter((c) => datos[c].trim()).map((c) => [ROTULOS[c], datos[c].trim()] as const);
  const listaAdjuntos = adjuntos.map((a) => `${a.name} (${pesoLegible(a.size)})`);

  const texto = [
    "Consulta desde el formulario de onwork.com.ar",
    "",
    ...filas.map(([rotulo, valor]) => `${rotulo}: ${valor}`),
    ...(listaAdjuntos.length ? ["", `Adjuntos: ${listaAdjuntos.join(", ")}`] : []),
    "",
    "Para responder, respondé este mail: va directo a la persona.",
  ].join("\n");

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#231f20">
<p style="margin:0 0 16px">Consulta desde el formulario de onwork.com.ar</p>
<table cellpadding="6" style="border-collapse:collapse">
${filas
  .map(
    ([rotulo, valor]) =>
      `<tr><td style="vertical-align:top;font-weight:bold;padding-right:16px">${escapar(rotulo)}</td><td style="white-space:pre-wrap">${escapar(valor)}</td></tr>`,
  )
  .join("\n")}
${listaAdjuntos.length ? `<tr><td style="vertical-align:top;font-weight:bold;padding-right:16px">Adjuntos</td><td>${escapar(listaAdjuntos.join(", "))}</td></tr>` : ""}
</table>
<p style="margin:16px 0 0;color:#5e6166">Para responder, respondé este mail: va directo a la persona.</p>
</div>`;

  return { texto, html };
}

/**
 * ✏️ Borrador para que Nachi corrija: la respuesta automática a quien escribe.
 * Solo sale con CONTACT_CONFIRMACION=1 (cuando el dominio esté verificado en Resend).
 */
export function mailConfirmacion(nombre: string, whatsapp: string) {
  const saludo = nombre.trim() ? `Hola, ${nombre.trim()}:` : "Hola:";
  const lineas = [
    saludo,
    "Recibimos tu consulta y te respondemos a la brevedad.",
    `Si querés sumar algo, respondé este mail o escribinos por WhatsApp al ${whatsapp}.`,
    "On Work · Desde 1990 hacemos que tu marca se vea, se use y se recuerde.",
  ];
  return {
    asunto: "Recibimos tu consulta · On Work",
    texto: lineas.join("\n\n"),
    html: `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#231f20">${lineas
      .map((l) => `<p style="margin:0 0 12px">${escapar(l)}</p>`)
      .join("")}</div>`,
  };
}
