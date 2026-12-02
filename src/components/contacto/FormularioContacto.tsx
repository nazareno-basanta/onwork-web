"use client";

/**
 * Formulario de mail de /contacto (prompt 10 de Nachi, 01/12/2026): el camino
 * alternativo a WhatsApp. Valida en el navegador con las mismas reglas que el
 * servidor (lib/contacto.ts) y manda todo a /api/contacto, que lo envía con
 * Resend. Accesible: cada campo con su rótulo y su error asociado, y al
 * enviar con errores el foco va al primero.
 *
 * Estados: listo → enviando → enviado (gracias en la misma página) o error
 * (con la alternativa de WhatsApp). Antispam: un campo trampa oculto y el
 * momento en que se abrió el formulario (ver /api/contacto).
 */

import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Icon from "@/components/Icon";
import WhatsAppLink from "@/components/WhatsAppLink";
import { CONTACTO } from "@/data/contacto";
import {
  ACEPTA,
  CAMPOS,
  CAMPO_TRAMPA,
  MAX_ARCHIVOS,
  MAX_BYTES,
  OBLIGATORIOS,
  pesoLegible,
  validarArchivos,
  validarCampos,
  type Campo,
  type DatosContacto,
  type Errores,
} from "@/lib/contacto";
import { mensajeWeb } from "@/lib/mensajes";
import { btn } from "@/lib/ui";
import { cn } from "@/lib/utils";

const T = CONTACTO.formulario;
const VACIO = Object.fromEntries(CAMPOS.map((c) => [c, ""])) as DatosContacto;
type Estado = "listo" | "enviando" | "enviado" | "error";

const claseCampo =
  "mt-2 w-full rounded-2xl border-2 border-ow-black bg-white px-4 py-3 text-base text-ow-black placeholder:text-ow-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ow-black";

function MensajeError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-sm font-semibold text-ow-black">
      <Icon name="alerta" size={18} className="mt-px shrink-0" />
      {children}
    </p>
  );
}

export default function FormularioContacto() {
  const id = useId();
  const [datos, setDatos] = useState<DatosContacto>(VACIO);
  const [archivos, setArchivos] = useState<File[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>("listo");
  const inicio = useRef(0);
  const trampa = useRef<HTMLInputElement>(null);
  const gracias = useRef<HTMLHeadingElement>(null);

  // Cuándo se abrió el formulario (antispam: menos de 3 s es un robot).
  useEffect(() => {
    inicio.current = Date.now();
  }, []);

  useEffect(() => {
    if (estado === "enviado") gracias.current?.focus();
  }, [estado]);

  const idDe = (campo: Campo | "archivos") => `${id}-${campo}`;
  const sinError = (campo: Campo | "archivos") =>
    setErrores((e) => {
      if (!e[campo]) return e;
      const resto = { ...e };
      delete resto[campo];
      return resto;
    });

  const cambiar = (campo: Campo) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDatos((d) => ({ ...d, [campo]: e.target.value }));
    sinError(campo);
  };

  const sumarArchivos = (e: ChangeEvent<HTMLInputElement>) => {
    const nuevos = [...(e.target.files ?? [])];
    // Se vacía el selector: la lista de verdad es la de abajo (se pueden quitar de a uno).
    e.target.value = "";
    if (nuevos.length === 0) return;
    const todos = [...archivos, ...nuevos];
    const error = validarArchivos(todos);
    if (error) {
      setErrores((er) => ({ ...er, archivos: error }));
      return;
    }
    setArchivos(todos);
    sinError("archivos");
  };

  const quitarArchivo = (i: number) => {
    setArchivos((a) => a.filter((_, j) => j !== i));
    sinError("archivos");
  };

  const enfocarPrimerError = (errs: Errores) => {
    const primero = ([...CAMPOS, "archivos"] as const).find((c) => errs[c]);
    if (primero) document.getElementById(idDe(primero))?.focus();
  };

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validarCampos(datos);
    const errorArchivos = validarArchivos(archivos);
    if (errorArchivos) errs.archivos = errorArchivos;
    setErrores(errs);
    if (Object.keys(errs).length > 0) {
      enfocarPrimerError(errs);
      return;
    }

    setEstado("enviando");
    const cuerpo = new FormData();
    for (const c of CAMPOS) cuerpo.append(c, datos[c]);
    for (const a of archivos) cuerpo.append("archivos", a);
    cuerpo.append("inicio", String(inicio.current));
    cuerpo.append(CAMPO_TRAMPA, trampa.current?.value ?? "");
    try {
      const r = await fetch("/api/contacto", { method: "POST", body: cuerpo });
      const resultado = (await r.json().catch(() => ({}))) as { ok?: boolean; errores?: Errores };
      if (r.ok && resultado.ok) {
        setEstado("enviado");
      } else if (r.status === 400 && resultado.errores) {
        setErrores(resultado.errores);
        setEstado("listo");
        enfocarPrimerError(resultado.errores);
      } else {
        setEstado("error");
      }
    } catch {
      setEstado("error");
    }
  };

  const otraConsulta = () => {
    setDatos(VACIO);
    setArchivos([]);
    setErrores({});
    inicio.current = Date.now();
    setEstado("listo");
  };

  if (estado === "enviado") {
    return (
      <div className="mt-8 rounded-2xl bg-white px-6 py-7" role="status">
        <h3 ref={gracias} tabIndex={-1} className="flex items-center gap-3 font-display text-xl font-extrabold outline-none">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ow-yellow">
            <Icon name="check" size={20} />
          </span>
          {T.graciasTitulo}
        </h3>
        <p className="mt-3 text-ow-black/80">{T.graciasTexto}</p>
        <button type="button" onClick={otraConsulta} className={cn(btn.line, "mt-6")}>
          {T.otraConsulta}
        </button>
      </div>
    );
  }

  const campo = (
    c: Campo,
    opciones: { tipo?: string; area?: boolean; autoComplete?: string; ayuda?: string; ancho?: boolean } = {},
  ) => {
    const obligatorio = OBLIGATORIOS.includes(c);
    const error = errores[c];
    const descripcion = [opciones.ayuda && `${idDe(c)}-ayuda`, error && `${idDe(c)}-error`].filter(Boolean).join(" ");
    const props = {
      id: idDe(c),
      name: c,
      value: datos[c],
      onChange: cambiar(c),
      required: obligatorio,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": descripcion || undefined,
      autoComplete: opciones.autoComplete,
    };
    return (
      <div className={cn(opciones.ancho && "sm:col-span-2")}>
        <label htmlFor={idDe(c)} className="font-display text-sm font-bold">
          {T.rotulos[c]}
          {obligatorio && <span aria-hidden="true"> *</span>}
        </label>
        {opciones.area ? (
          <textarea {...props} rows={5} className={cn(claseCampo, "min-h-36 resize-y")} />
        ) : (
          <input {...props} type={opciones.tipo ?? "text"} className={cn(claseCampo, "h-12")} />
        )}
        {opciones.ayuda && (
          <p id={`${idDe(c)}-ayuda`} className="mt-1.5 text-sm text-ow-gray">
            {opciones.ayuda}
          </p>
        )}
        <MensajeError id={`${idDe(c)}-error`}>{error}</MensajeError>
      </div>
    );
  };

  const pesoTotal = archivos.reduce((t, a) => t + a.size, 0);
  const enviando = estado === "enviando";

  return (
    <form onSubmit={enviar} noValidate className="mt-8" aria-busy={enviando}>
      <p className="text-sm text-ow-gray">{T.obligatorios}</p>

      {/* Campo trampa: oculto para las personas y para el lector de pantalla. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={`${id}-trampa`}>No completar</label>
        <input ref={trampa} id={`${id}-trampa`} name={CAMPO_TRAMPA} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-6 grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {campo("nombre", { autoComplete: "name" })}
        {campo("empresa", { autoComplete: "organization" })}
        {campo("mail", { tipo: "email", autoComplete: "email" })}
        {campo("telefono", { tipo: "tel", autoComplete: "tel" })}
        {campo("producto", { ancho: true })}
        {campo("cantidad")}
        {campo("fecha", { ayuda: T.ayudaFecha })}
        {campo("mensaje", { area: true, ancho: true })}

        {/* Archivos: el selector queda oculto a la vista (no al teclado) y su rótulo hace de botón. */}
        <div className="sm:col-span-2">
          <p className="font-display text-sm font-bold">{T.archivosTitulo}</p>
          <p id={`${idDe("archivos")}-ayuda`} className="mt-1.5 text-sm text-ow-gray">
            {T.ayudaArchivos}
          </p>
          <div className="mt-3">
            <input
              id={idDe("archivos")}
              type="file"
              multiple
              accept={ACEPTA}
              onChange={sumarArchivos}
              disabled={archivos.length >= MAX_ARCHIVOS || enviando}
              aria-describedby={[`${idDe("archivos")}-ayuda`, errores.archivos && `${idDe("archivos")}-error`].filter(Boolean).join(" ")}
              aria-invalid={errores.archivos ? true : undefined}
              className="peer sr-only"
            />
            <label
              htmlFor={idDe("archivos")}
              className={cn(
                btn.line,
                "cursor-pointer gap-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ow-black peer-disabled:pointer-events-none peer-disabled:opacity-40",
              )}
            >
              <Icon name="clip" size={18} />
              {T.sumarArchivos}
            </label>
          </div>
          {archivos.length > 0 && (
            <>
              <ul className="mt-4 divide-y-2 divide-ow-black/10 rounded-2xl bg-white px-4">
                {archivos.map((a, i) => (
                  <li key={`${a.name}-${i}`} className="flex items-center gap-3 py-2.5">
                    <Icon name="documento" size={18} className="shrink-0 text-ow-gray" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold">{a.name}</span>
                    <span className="shrink-0 text-sm text-ow-gray tabular-nums">{pesoLegible(a.size)}</span>
                    <button
                      type="button"
                      onClick={() => quitarArchivo(i)}
                      disabled={enviando}
                      aria-label={`${T.quitarArchivo} ${a.name}`}
                      className="grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300 ease-ow hover:bg-ow-paper-soft"
                    >
                      <Icon name="quitar" size={18} />
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm text-ow-gray tabular-nums">
                {pesoLegible(pesoTotal)} de {pesoLegible(MAX_BYTES)}
              </p>
            </>
          )}
          <MensajeError id={`${idDe("archivos")}-error`}>{errores.archivos}</MensajeError>
        </div>

        {campo("link", { tipo: "url", ayuda: T.ayudaLink, ancho: true })}
      </div>

      {estado === "error" && (
        <div role="alert" className="mt-8 rounded-2xl bg-white px-5 py-4">
          <p className="flex items-start gap-2 font-semibold">
            <Icon name="alerta" size={18} className="mt-0.5 shrink-0" />
            {T.error}
          </p>
          <WhatsAppLink
            tone="yellow"
            className="mt-4"
            message={mensajeWeb(datos.producto.trim() || undefined)}
          >
            {CONTACTO.boton}
          </WhatsAppLink>
        </div>
      )}

      <div className="mt-8">
        <button type="submit" disabled={enviando} className={cn(btn.black, "disabled:opacity-60")}>
          {enviando ? T.enviando : T.boton}
        </button>
        <p className="mt-3 text-sm text-ow-gray">{T.privacidad}</p>
      </div>
    </form>
  );
}
