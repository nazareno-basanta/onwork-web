// Pruebas de los resaltes en los textos (**negrita**, ==subrayado==, [link](#ancla)). Correr con: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { partesMarcadas, sinMarcado } from "./marcado.ts";
import { tieneMarcador } from "./utils.ts";

test("separa negrita, subrayado y texto común, en orden", () => {
  assert.deepEqual(partesMarcadas("Nació en **1990** y ==eligieron emprender==."), [
    { tipo: "texto", texto: "Nació en " },
    { tipo: "negrita", texto: "1990" },
    { tipo: "texto", texto: " y " },
    { tipo: "subrayado", texto: "eligieron emprender", orden: 0 },
    { tipo: "texto", texto: "." },
  ]);
});

test("numera los subrayados para que se dibujen uno después del otro", () => {
  const subrayados = partesMarcadas("==uno==, **dos** y ==tres==").filter((p) => p.tipo === "subrayado");
  assert.deepEqual(
    subrayados.map((p) => p.tipo === "subrayado" && p.orden),
    [0, 1],
  );
});

test("un link dentro del sitio es link; uno de afuera queda como texto", () => {
  assert.deepEqual(partesMarcadas("[Nueve técnicas](#tecnicas), de la serigrafía"), [
    { tipo: "link", texto: "Nueve técnicas", href: "#tecnicas" },
    { tipo: "texto", texto: ", de la serigrafía" },
  ]);
  assert.deepEqual(partesMarcadas("[Catálogos](/catalogos)")[0], { tipo: "link", texto: "Catálogos", href: "/catalogos" });
  assert.deepEqual(partesMarcadas("[otro sitio](https://ejemplo.com)"), [{ tipo: "texto", texto: "otro sitio" }]);
});

test("sin marcas, queda el texto tal cual", () => {
  assert.deepEqual(partesMarcadas("Texto sin resaltes."), [{ tipo: "texto", texto: "Texto sin resaltes." }]);
  assert.deepEqual(partesMarcadas(""), []);
});

test("sinMarcado devuelve el texto limpio", () => {
  assert.equal(sinMarcado("En **1990**, ==a medida== y [con link](#ancla)."), "En 1990, a medida y con link.");
});

test("un link no es un marcador pendiente; un [dato] sí", () => {
  assert.equal(tieneMarcador("[Nueve técnicas](#tecnicas), de la serigrafía"), false);
  assert.equal(tieneMarcador("Hoy somos [cantidad] personas."), true);
  assert.equal(tieneMarcador("[Link](#a) y [dato]"), true);
});
