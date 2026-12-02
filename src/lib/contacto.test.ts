// Pruebas del formulario de mail de /contacto (campos, adjuntos y el mail que llega). Correr con: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_BYTES,
  MENSAJES_ERROR,
  asuntoConsulta,
  extension,
  mailConsulta,
  pesoLegible,
  validarArchivos,
  validarCampos,
  type DatosContacto,
} from "./contacto.ts";

const completos: DatosContacto = {
  nombre: "Ana",
  empresa: "Casa Fernandes",
  mail: "ana@ejemplo.com",
  telefono: "",
  producto: "Mates térmicos",
  cantidad: "100",
  fecha: "",
  mensaje: "Con el logo grabado.",
  link: "",
};

test("con los obligatorios completos, no hay errores", () => {
  assert.deepEqual(validarCampos(completos), {});
});

test("nombre, mail, producto y mensaje son obligatorios", () => {
  const errores = validarCampos({ ...completos, nombre: " ", mail: "", producto: "", mensaje: "" });
  assert.deepEqual(Object.keys(errores).sort(), ["mail", "mensaje", "nombre", "producto"]);
  assert.equal(errores.nombre, MENSAJES_ERROR.obligatorio);
});

test("el mail tiene que tener forma de mail", () => {
  assert.equal(validarCampos({ ...completos, mail: "ana@ejemplo" }).mail, MENSAJES_ERROR.mail);
  assert.equal(validarCampos({ ...completos, mail: "ana ejemplo.com" }).mail, MENSAJES_ERROR.mail);
  assert.equal(validarCampos({ ...completos, mail: " ana@ejemplo.com.ar " }).mail, undefined);
});

test("el link es opcional, pero si está tiene que ser una dirección", () => {
  assert.equal(validarCampos({ ...completos, link: "drive.google.com/abc" }).link, MENSAJES_ERROR.link);
  assert.equal(validarCampos({ ...completos, link: "https://we.tl/t-abc123" }).link, undefined);
});

test("un texto demasiado largo es un error", () => {
  assert.equal(validarCampos({ ...completos, mensaje: "a".repeat(5001) }).mensaje, MENSAJES_ERROR.largo);
});

test("adjuntos: hasta 3, de los tipos aceptados y 4 MB en total", () => {
  const mb = 1024 * 1024;
  assert.equal(validarArchivos([]), null);
  assert.equal(validarArchivos([{ name: "logo.AI", size: mb }, { name: "manual.pdf", size: 2 * mb }]), null);
  assert.equal(
    validarArchivos([1, 2, 3, 4].map((n) => ({ name: `foto${n}.jpg`, size: 10 }))),
    MENSAJES_ERROR.cantidadArchivos,
  );
  assert.equal(validarArchivos([{ name: "programa.exe", size: 10 }]), MENSAJES_ERROR.tipo);
  assert.equal(validarArchivos([{ name: "sin-extension", size: 10 }]), MENSAJES_ERROR.tipo);
  assert.equal(validarArchivos([{ name: "a.png", size: MAX_BYTES }, { name: "b.png", size: 1 }]), MENSAJES_ERROR.peso);
});

test("extensión y peso legible", () => {
  assert.equal(extension("Logo Final.PDF"), "pdf");
  assert.equal(extension("archivo"), "");
  assert.equal(pesoLegible(2.4 * 1024 * 1024), "2,4 MB");
  assert.equal(pesoLegible(4 * 1024 * 1024), "4 MB");
  assert.equal(pesoLegible(850 * 1024), "850 KB");
  assert.equal(pesoLegible(10), "1 KB");
});

test("asunto: Consulta web · nombre · empresa (sin empresa, sin el último tramo)", () => {
  assert.equal(asuntoConsulta(completos), "Consulta web · Ana · Casa Fernandes");
  assert.equal(asuntoConsulta({ ...completos, empresa: "" }), "Consulta web · Ana");
});

test("el mail lleva los campos completos y escapa el HTML", () => {
  const { texto, html } = mailConsulta({ ...completos, mensaje: "<b>hola</b> & chau" }, [{ name: "logo.ai", size: 2048 }]);
  assert.match(texto, /Qué producto o servicio: Mates térmicos/);
  assert.match(texto, /Adjuntos: logo\.ai \(2 KB\)/);
  assert.doesNotMatch(texto, /Teléfono/);
  assert.match(html, /&lt;b&gt;hola&lt;\/b&gt; &amp; chau/);
  assert.doesNotMatch(html, /<b>hola/);
});
