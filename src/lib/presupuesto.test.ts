// Pruebas de las operaciones del presupuesto. Correr con: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  OTRO_MAXIMO,
  cambiarCantidad,
  cambiarColor,
  depurar,
  estaEnOtro,
  leerGuardado,
  normalizarCantidad,
  quitar,
  sumar,
  sumarTextoAOtro,
  VERSION,
} from "./presupuesto.ts";

test("sumar a Otro: separa con coma, no repite y nunca corta a mitad de palabra", () => {
  let otro = sumarTextoAOtro("", "Cintas sublimadas (catálogo Cintas e identificación)");
  assert.equal(otro, "Cintas sublimadas (catálogo Cintas e identificación)");
  otro = sumarTextoAOtro(otro!, "Pines (catálogo Cintas e identificación)");
  assert.equal(otro, "Cintas sublimadas (catálogo Cintas e identificación), Pines (catálogo Cintas e identificación)");
  assert.equal(sumarTextoAOtro(otro!, "pines (catálogo cintas e identificación)"), otro, "ya estaba: no se repite");
  assert.equal(sumarTextoAOtro("gorra trucker", "Gorra trucker"), "gorra trucker");
  assert.ok(estaEnOtro("Gorras trucker, delantales", "delantales"));

  // Las seis líneas de Cintas (más de 300 caracteres) entran enteras.
  const secciones = ["Cintas sublimadas", "Cintas largas", "Cintas cortas", "Identificadores", "Pines", "Botones, medallas y pulseras"];
  const todas = secciones.reduce((o, s) => sumarTextoAOtro(o, `${s} (catálogo Cintas e identificación)`)!, "");
  assert.ok(todas.length > 300);
  assert.ok(todas.endsWith("Botones, medallas y pulseras (catálogo Cintas e identificación)"));

  // Si no entra, no se suma (null): nada queda cortado.
  assert.equal(sumarTextoAOtro("x".repeat(OTRO_MAXIMO - 5), "Pines (catálogo Cintas e identificación)"), null);
});

test("sumar arranca en 1 y, si el producto ya está en ese color, suma", () => {
  let lineas = sumar([], "OW-DRK-01");
  assert.deepEqual(lineas, [{ codigo: "OW-DRK-01", color: "", cantidad: 1 }]);
  lineas = sumar(lineas, "OW-DRK-01");
  assert.equal(lineas[0].cantidad, 2);
  lineas = sumar(lineas, "OW-DRK-01", "Negro");
  assert.equal(lineas.length, 2, "otro color es otra línea");
});

test("la cantidad es entera, de 1 a 99.999, sin mínimo de pedido", () => {
  assert.equal(normalizarCantidad(0), 1);
  assert.equal(normalizarCantidad(-5), 1);
  assert.equal(normalizarCantidad(2.6), 3);
  assert.equal(normalizarCantidad(1e9), 99999);
  assert.equal(normalizarCantidad(Number.NaN), 1);
  assert.equal(cambiarCantidad([{ codigo: "A", color: "", cantidad: 1 }], "A", "", 250)[0].cantidad, 250);
});

test("cambiar a un color que ya estaba une las dos líneas", () => {
  const lineas = [
    { codigo: "A", color: "", cantidad: 10 },
    { codigo: "A", color: "Negro", cantidad: 5 },
  ];
  assert.deepEqual(cambiarColor(lineas, "A", "", "Negro"), [{ codigo: "A", color: "Negro", cantidad: 15 }]);
  assert.deepEqual(cambiarColor(lineas, "A", "", "Blanco")[0], { codigo: "A", color: "Blanco", cantidad: 10 });
});

test("quitar y depurar", () => {
  const lineas = [
    { codigo: "A", color: "", cantidad: 1 },
    { codigo: "B", color: "", cantidad: 1 },
  ];
  assert.deepEqual(quitar(lineas, "A", ""), [lineas[1]]);
  assert.deepEqual(depurar(lineas, new Set(["B"])), [lineas[1]]);
});

test("lo guardado roto o de otro formato no rompe nada", () => {
  assert.deepEqual(leerGuardado(null), { lineas: [], otro: "", enviado: false });
  assert.deepEqual(leerGuardado("{no es json"), { lineas: [], otro: "", enviado: false });
  assert.deepEqual(leerGuardado('{"lineas":[{"codigo":1},{"codigo":"A","color":"","cantidad":3}],"otro":5,"enviado":true}'), {
    lineas: [{ codigo: "A", color: "", cantidad: 3 }],
    otro: "",
    enviado: true,
  });
});

test("versión 1 (antes del 25/11): pasa por los cambios de códigos de la 2 y de la 3", () => {
  const lineas = [
    { codigo: "OW-CUA-11", color: "Negro", cantidad: 50 }, // Sábato: solo cambió en la 2
    { codigo: "OW-OFI-18", color: "", cantidad: 100 }, // Kavanagh Mini: 18 → 20 → 22
    { codigo: "OW-OFI-24", color: "Blanco", cantidad: 30 }, // Colón Tarjetero (San Miguel): 24 → 26 → 28
    { codigo: "OW-OFI-17", color: "", cantidad: 10 }, // Planetario: solo cambió en la 3
    { codigo: "OW-CUA-01", color: "", cantidad: 20 }, // Borges: no cambió
  ];
  const esperado = [
    { codigo: "OW-CUA-12", color: "Negro", cantidad: 50 },
    { codigo: "OW-OFI-22", color: "", cantidad: 100 },
    { codigo: "OW-OFI-28", color: "Blanco", cantidad: 30 },
    { codigo: "OW-OFI-19", color: "", cantidad: 10 },
    { codigo: "OW-CUA-01", color: "", cantidad: 20 },
  ];
  assert.deepEqual(leerGuardado(JSON.stringify({ v: 1, lineas, otro: "", enviado: false })).lineas, esperado);
  // Lo guardado antes de que existiera el "v" también es de la versión 1.
  assert.deepEqual(leerGuardado(JSON.stringify({ lineas })).lineas, esperado);
});

test("versión 2 (del 25/11 al 30/11): solo pasa por el cambio de Oficina", () => {
  const guardado = JSON.stringify({
    v: 2,
    lineas: [
      { codigo: "OW-OFI-18", color: "Negro", cantidad: 100 }, // Wulff: 18 → 20
      { codigo: "OW-OFI-26", color: "", cantidad: 50 }, // Colón Tarjetero (San Miguel): 26 → 28
      { codigo: "OW-CUA-11", color: "", cantidad: 1 }, // Arlt: no se toca
      { codigo: "OW-OFI-16", color: "Azul", cantidad: 5 }, // Bolsa: no cambió
    ],
  });
  assert.deepEqual(leerGuardado(guardado).lineas, [
    { codigo: "OW-OFI-20", color: "Negro", cantidad: 100 },
    { codigo: "OW-OFI-28", color: "", cantidad: 50 },
    { codigo: "OW-CUA-11", color: "", cantidad: 1 },
    { codigo: "OW-OFI-16", color: "Azul", cantidad: 5 },
  ]);
});

test("versión 3 (desde el 30/11): no se toca", () => {
  assert.equal(VERSION, 3);
  const guardado = JSON.stringify({
    v: VERSION,
    lineas: [
      { codigo: "OW-OFI-18", color: "Negro", cantidad: 10 }, // Pacífico Ergo
      { codigo: "OW-OFI-28", color: "", cantidad: 10 }, // San Miguel
      { codigo: "OW-CUA-11", color: "", cantidad: 1 }, // Arlt
    ],
  });
  assert.deepEqual(
    leerGuardado(guardado).lineas.map((l) => l.codigo),
    ["OW-OFI-18", "OW-OFI-28", "OW-CUA-11"],
  );
});
