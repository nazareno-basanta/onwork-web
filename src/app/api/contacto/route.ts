import { Resend } from "resend";
import {
  CAMPOS,
  CAMPO_TRAMPA,
  TIEMPO_MINIMO_MS,
  asuntoConsulta,
  mailConfirmacion,
  mailConsulta,
  validarArchivos,
  validarCampos,
  type DatosContacto,
} from "@/lib/contacto";
import { SITE } from "@/lib/site";

/**
 * Recibe el formulario de /contacto y lo manda por mail con Resend
 * (prompt 10 de Nachi, 01/12/2026). No guarda nada: ni datos ni archivos, y
 * no deja en los registros nada de la persona.
 *
 * Variables de entorno (en Vercel, nunca en el código; ver .env.example):
 * RESEND_API_KEY, CONTACT_TO (a quién llega), CONTACT_FROM (quién lo manda) y
 * CONTACT_CONFIRMACION=1 para mandarle una confirmación a quien escribe.
 *
 * Corre en Node.js, que es lo que usa Next por defecto. (Con cacheComponents
 * no se puede escribir `export const runtime = "nodejs"`: Next lo rechaza.)
 */

const respuesta = (cuerpo: object, status = 200) => Response.json(cuerpo, { status });

export async function POST(pedido: Request) {
  let form: FormData;
  try {
    form = await pedido.formData();
  } catch {
    return respuesta({ ok: false, error: "formato" }, 400);
  }

  // Antispam: el campo trampa vino completo o se mandó en menos de 3 s. Se
  // responde "ok" sin mandar nada, así el robot no aprende qué falló.
  const inicio = Number(form.get("inicio"));
  if (form.get(CAMPO_TRAMPA) || !inicio || Date.now() - inicio < TIEMPO_MINIMO_MS) {
    return respuesta({ ok: true });
  }

  const datos = Object.fromEntries(
    CAMPOS.map((campo) => {
      const valor = form.get(campo);
      return [campo, typeof valor === "string" ? valor.trim() : ""];
    }),
  ) as DatosContacto;
  const errores = validarCampos(datos);
  const archivos = form.getAll("archivos").filter((a): a is File => a instanceof File && a.size > 0);
  const errorArchivos = validarArchivos(archivos);
  if (errorArchivos) errores.archivos = errorArchivos;
  if (Object.keys(errores).length > 0) return respuesta({ ok: false, errores }, 400);

  const { RESEND_API_KEY: clave, CONTACT_TO: para, CONTACT_FROM: de } = process.env;
  if (!clave || !para || !de) {
    console.error("contacto: faltan variables de entorno (RESEND_API_KEY, CONTACT_TO o CONTACT_FROM)");
    return respuesta({ ok: false, error: "configuracion" }, 503);
  }

  const resend = new Resend(clave);
  const { texto, html } = mailConsulta(datos, archivos);
  const { error } = await resend.emails.send({
    from: de,
    to: para.split(",").map((m) => m.trim()),
    replyTo: datos.mail,
    subject: asuntoConsulta(datos),
    text: texto,
    html,
    attachments: await Promise.all(
      archivos.map(async (a) => ({ filename: a.name, content: Buffer.from(await a.arrayBuffer()) })),
    ),
  });
  if (error) {
    // Solo el tipo de error: nada de los datos de la persona.
    console.error(`contacto: Resend no pudo mandar la consulta (${error.name})`);
    return respuesta({ ok: false, error: "envio" }, 502);
  }

  // Confirmación a quien escribe: solo cuando el dominio esté verificado en Resend.
  if (process.env.CONTACT_CONFIRMACION === "1") {
    const confirmacion = mailConfirmacion(datos.nombre, SITE.whatsappVisible);
    const { error: errorConfirmacion } = await resend.emails.send({
      from: de,
      to: datos.mail,
      subject: confirmacion.asunto,
      text: confirmacion.texto,
      html: confirmacion.html,
    });
    // La consulta ya llegó: si la confirmación falla, no se le avisa a la persona.
    if (errorConfirmacion) console.error(`contacto: no salió la confirmación (${errorConfirmacion.name})`);
  }

  return respuesta({ ok: true });
}
