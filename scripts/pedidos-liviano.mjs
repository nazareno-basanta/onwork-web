// Pasa las fotos de "Pedidos reales" (public/pedidos/) de JPG a WebP, livianas
// y sin perder calidad visible. Uso: npm run pedidos-liviano
//
// Las fotos de pedidos llegan de Instagram como JPG pesados (hasta ~770 KB) y
// no pasan por npm run productos (eso es solo para el catálogo). Este script
// las convierte con los mismos parámetros que ya usa productos.mjs
// (sharp, rotate() para respetar la orientación EXIF, webp quality 80) y
// borra el JPG original. Después hay que actualizar las rutas ".jpg" a
// ".webp" en src/data/pedidos.ts.
//
// Se puede correr todas las veces que haga falta: si una foto ya es .webp, la
// deja como está.

import { readdir, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROYECTO = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARPETA = join(PROYECTO, "public/pedidos");

async function fotosJpg(carpeta) {
  const resultado = [];
  for (const nombre of await readdir(carpeta, { withFileTypes: true })) {
    const ruta = join(carpeta, nombre.name);
    if (nombre.isDirectory()) resultado.push(...(await fotosJpg(ruta)));
    else if (/\.jpe?g$/i.test(nombre.name)) resultado.push(ruta);
  }
  return resultado;
}

const jpgs = await fotosJpg(CARPETA);
if (jpgs.length === 0) {
  console.log("No hay fotos JPG en public/pedidos/: ya están todas en WebP.");
  process.exit(0);
}

let antes = 0;
let despues = 0;
for (const jpg of jpgs) {
  const webp = jpg.replace(/\.jpe?g$/i, ".webp");
  const pesoAntes = (await stat(jpg)).size;
  await sharp(jpg).rotate().webp({ quality: 80, effort: 5 }).toFile(webp);
  const pesoDespues = (await stat(webp)).size;
  await rm(jpg);
  antes += pesoAntes;
  despues += pesoDespues;
  console.log(`${jpg.replace(PROYECTO + "/", "")} → .webp: ${Math.round(pesoAntes / 1024)} KB → ${Math.round(pesoDespues / 1024)} KB`);
}
console.log(`\nTotal: ${Math.round(antes / 1024)} KB → ${Math.round(despues / 1024)} KB`);
console.log("Ahora actualizá las rutas \".jpg\" a \".webp\" en src/data/pedidos.ts.");
