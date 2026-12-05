// Pasa una foto de producto de fondo gris (o de color) a fondo blanco puro,
// para que se funda con las tarjetas del catálogo. Solo en la Mac.
//
//   npm run fondo-blanco -- "../Catálogo X/Imágenes X/<CODIGO> <Nombre>/foto.jpg"
//
// Deja al lado de la original una copia "<nombre>_fondo-blanco.png" (la
// original no se toca). El objeto lo separa la función "Copiar sujeto" de
// macOS (scripts/fondo-blanco.swift), así que la sombra del piso desaparece.
//
// Si queda fondo encerrado dentro del objeto (el hueco de una manija, por
// ejemplo), se blanquea con --hueco x,y: un punto de ese hueco, en píxeles de
// la foto original. Se puede repetir.
//
// Si el recorte se come partes de color del producto (la taza dorada que se ve
// por el asa de otra, por ejemplo), --color las recupera: dentro del objeto,
// todo lo que tiene color vuelve. Solo sirve con fondo gris, no de color
// (Lavalle Degradé, 04/12/2026).
//
// Ojo: la copia nueva corre la numeración de las fotos de esa carpeta. Después,
// revisar los números de ese producto en src/data/productos-ajustes.ts y correr
// npm run productos.

import { execFileSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const PROYECTO = join(dirname(fileURLToPath(import.meta.url)), "..");
const FUENTE = join(PROYECTO, "scripts/fondo-blanco.swift");
const CACHE = join(PROYECTO, "node_modules/.cache/fondo-blanco");
const PROGRAMA = join(CACHE, "mascara");
/** Cuánto puede cambiar el color dentro de un hueco (0–255). */
const TOLERANCIA_HUECO = 14;
/**
 * Con --color: cuánto color (el canal más alto menos el más bajo, 0–255) hace
 * falta para que un píxel vuelva a ser producto. El fondo gris y las sombras
 * de las tazas Lavalle llegan a 35; el dorado en sombra pasa de 70.
 */
const COLOR_DESDE = 40;
const COLOR_LLENO = 55;
/** Con --color: un agujero encerrado de hasta esta parte de la foto se rellena (0,05 %). */
const AGUJERO_MAXIMO = 0.0005;
/** Para buscar agujeros, todo lo que no es casi opaco cuenta (también las manchas a medias). */
const OPACO = 250;

const args = process.argv.slice(2);
const huecos = [];
const fotos = [];
let conColor = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--hueco") huecos.push(args[++i].split(",").map(Number));
  else if (args[i] === "--color") conColor = true;
  else fotos.push(args[i]);
}
if (fotos.length !== 1 || huecos.some((h) => h.length !== 2 || h.some(Number.isNaN))) {
  console.error('Uso: npm run fondo-blanco -- "<ruta de la foto>" [--hueco x,y] [--color]');
  process.exit(1);
}
const foto = fotos[0];
const salida = join(dirname(foto), `${basename(foto, extname(foto))}_fondo-blanco.png`);
if (existsSync(salida)) {
  console.error(`Ya existe ${basename(salida)}: si querés rehacerla, borrala primero.`);
  process.exit(1);
}

// Compila el programa de la máscara la primera vez (o si cambió).
await mkdir(CACHE, { recursive: true });
if (!existsSync(PROGRAMA) || statSync(PROGRAMA).mtimeMs < statSync(FUENTE).mtimeMs) {
  execFileSync("swiftc", ["-O", FUENTE, "-o", PROGRAMA], { stdio: "inherit" });
}
const archivoMascara = join(CACHE, "mascara.png");
execFileSync(PROGRAMA, [foto, archivoMascara], { stdio: "inherit" });

const { data: rgb, info } = await sharp(foto).rotate().flatten({ background: "#ffffff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const alfa = await sharp(archivoMascara).resize(W, H, { fit: "fill" }).extractChannel(0).raw().toBuffer();
await rm(archivoMascara);

// Color: dentro del rectángulo que ocupa el objeto, lo que tiene color vuelve a
// ser producto. Se mide en la foto apenas desenfocada, para que los brillos del
// glitter (casi blancos) no dejen agujeritos.
let recuperados = 0;
if (conColor) {
  const suave = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).blur(1.5).raw().toBuffer();
  let [x0, y0, x1, y1] = [W, H, -1, -1];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (alfa[y * W + x] <= 128) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * W + x;
      const [r, g, b] = [suave[i * 3], suave[i * 3 + 1], suave[i * 3 + 2]];
      const color = Math.max(r, g, b) - Math.min(r, g, b);
      const a = Math.round(255 * Math.min(1, Math.max(0, (color - COLOR_DESDE) / (COLOR_LLENO - COLOR_DESDE))));
      if (a <= alfa[i]) continue;
      if (alfa[i] < 128 && a >= 128) recuperados++;
      alfa[i] = a;
    }
  }
  // Lo que queda de fondo encerrado dentro del objeto y muy chico (una mancha
  // donde el dorado pasa a plateado) también es producto. El hueco de un asa
  // es mucho más grande, así que sigue siendo fondo.
  const maximo = Math.round(W * H * AGUJERO_MAXIMO);
  const visto = new Uint8Array(W * H);
  for (let inicio = 0; inicio < W * H; inicio++) {
    if (visto[inicio] || alfa[inicio] >= OPACO) continue;
    const zona = [];
    let tocaBorde = false;
    const pila = [inicio];
    visto[inicio] = 1;
    while (pila.length) {
      const p = pila.pop();
      zona.push(p);
      const x = p % W;
      const y = (p - x) / W;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) tocaBorde = true;
      for (const q of [x + 1 < W && p + 1, x > 0 && p - 1, y + 1 < H && p + W, y > 0 && p - W]) {
        if (q === false || visto[q] || alfa[q] >= OPACO) continue;
        visto[q] = 1;
        pila.push(q);
      }
    }
    if (tocaBorde || zona.length > maximo) continue;
    for (const p of zona) alfa[p] = 255;
    recuperados += zona.length;
  }
}

// Huecos: relleno por inundación desde cada punto, por color parecido al del
// punto; lo que se pinta pasa a ser fondo.
let pintados = 0;
for (const [x0, y0] of huecos) {
  const i0 = (y0 * W + x0) * 3;
  const ref = [rgb[i0], rgb[i0 + 1], rgb[i0 + 2]];
  const visto = new Uint8Array(W * H);
  const pila = [y0 * W + x0];
  visto[y0 * W + x0] = 1;
  while (pila.length) {
    const p = pila.pop();
    alfa[p] = 0;
    pintados++;
    const x = p % W;
    const y = (p - x) / W;
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const q = ny * W + nx;
      if (visto[q]) continue;
      visto[q] = 1;
      if (Math.max(...[0, 1, 2].map((c) => Math.abs(rgb[q * 3 + c] - ref[c]))) <= TOLERANCIA_HUECO) pila.push(q);
    }
  }
}
// Un poco de suavizado en el borde de los huecos, para que no quede serruchado.
const mascara = huecos.length || conColor ? await sharp(alfa, { raw: { width: W, height: H, channels: 1 } }).blur(0.6).extractChannel(0).raw().toBuffer() : alfa;

const rgba = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  rgba[i * 4] = rgb[i * 3];
  rgba[i * 4 + 1] = rgb[i * 3 + 1];
  rgba[i * 4 + 2] = rgb[i * 3 + 2];
  rgba[i * 4 + 3] = mascara[i];
}
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).flatten({ background: "#ffffff" }).png().toFile(salida);
const detalles = [huecos.length && `huecos: ${pintados} px`, conColor && `color recuperado: ${recuperados} px`].filter(Boolean);
console.log(`Listo: ${salida}${detalles.length ? ` (${detalles.join(" · ")})` : ""}`);
console.log("Revisá los números de fotos de ese producto en src/data/productos-ajustes.ts y corré npm run productos.");
