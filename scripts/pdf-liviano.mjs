// Achica un catálogo PDF para la web reemplazando solo sus fotos JPEG por
// versiones más chicas. Todo lo demás (texto, fuentes, páginas) queda igual,
// byte por byte.
//
// Uso: npm run pdf-liviano -- "<PDF original>" <slug>
//   Ej.: npm run pdf-liviano -- "../Catálogo Drinkware/Catálogo Drinkware OW 2026.pdf" drinkware
// Deja el resultado en public/catalogos/<slug>.pdf. El original no se toca.
//
// Por qué así: el PDF de Drinkware tiene cada página como una foto de
// 2382 x 3369 px con el texto invisible encima (OCR). Las herramientas de
// macOS que achican PDF (Vista Previa, PDFKit, el filtro "Reduce File Size")
// rehacen la página y pierden ese texto: ya no se puede buscar ni copiar, y
// Google no lo lee. Con 1754 px de lado (unos 150 dpi) y JPEG calidad 70,
// Drinkware pasa de 7,1 a 1,9 MB sin diferencia a la vista (01/12/2026).
//
// Solo sirve para PDF con la tabla de objetos sin comprimir (como los que
// exporta Illustrator o el de Drinkware). Si el PDF ya viene optimizado, el
// script avisa y no hace nada: esos ya son livianos.

import { execFileSync } from "node:child_process";
import { readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const LADO_MAX = 1754; // px del lado más largo de cada foto (A4 a ~150 dpi)
const CALIDAD = 70; // calidad JPEG (sharp)

const PROYECTO = join(dirname(fileURLToPath(import.meta.url)), "..");
const [entrada, slug] = process.argv.slice(2);
if (!entrada || !slug || !/^[a-z]+$/.test(slug)) {
  console.error('Uso: npm run pdf-liviano -- "<PDF original>" <slug>   (ej.: drinkware)');
  process.exit(1);
}
const salida = join(PROYECTO, "public/catalogos", `${slug}.pdf`);

const pdf = await readFile(resolve(entrada));
const texto = pdf.toString("latin1"); // 1 carácter = 1 byte: las posiciones coinciden

function frenar(motivo) {
  console.error(`✗ ${motivo}. No se escribió nada.`);
  process.exit(1);
}

// --- Leer la tabla de objetos (xref) ---------------------------------------
const startxref = Number(texto.slice(texto.lastIndexOf("startxref")).split(/\s+/)[1]);
const xref = texto.slice(startxref);
const cabeceraXref = xref.match(/^xref\s+0 (\d+)\s+/);
if (!cabeceraXref || texto.indexOf("startxref") !== texto.lastIndexOf("startxref") || texto.includes("/ObjStm")) {
  frenar("Este PDF tiene la tabla de objetos comprimida o editada varias veces (seguramente ya está optimizado)");
}
const total = Number(cabeceraXref[1]);
const posiciones = new Map();
for (let i = 0; i < total; i++) {
  const entrada = xref.slice(cabeceraXref[0].length + 20 * i, cabeceraXref[0].length + 20 * i + 20);
  if (entrada[17] === "n") posiciones.set(i, Number(entrada.slice(0, 10)));
}
const trailer = xref.slice(xref.indexOf("trailer"), xref.indexOf("startxref"));
const orden = [...posiciones.keys()].sort((a, b) => posiciones.get(a) - posiciones.get(b));
const limites = [...orden.map((n) => posiciones.get(n)), startxref];

// --- Rehacer el PDF cambiando solo las fotos --------------------------------
const partes = [pdf.subarray(0, limites[0])];
const nuevas = new Map();
let largo = limites[0];
let fotos = 0;
for (const [i, n] of orden.entries()) {
  let objeto = pdf.subarray(limites[i], limites[i + 1]);
  const dic = objeto.toString("latin1").match(/^(\d+ 0 obj\s*<<)(.*?)(>>\s*stream\r?\n)/s);
  if (dic && /\/Subtype\s*\/Image/.test(dic[2]) && /\/Filter\s*\/DCTDecode/.test(dic[2]) && /\/ColorSpace\s*\/DeviceRGB/.test(dic[2])) {
    const ancho = Number(dic[2].match(/\/Width (\d+)/)?.[1]);
    const alto = Number(dic[2].match(/\/Height (\d+)/)?.[1]);
    const bytes = Number(dic[2].match(/\/Length (\d+)/)?.[1]);
    if (Math.max(ancho, alto) > LADO_MAX && bytes) {
      const inicio = dic[0].length;
      const { data, info } = await sharp(objeto.subarray(inicio, inicio + bytes))
        .resize({ width: LADO_MAX, height: LADO_MAX, fit: "inside" })
        .jpeg({ quality: CALIDAD })
        .toBuffer({ resolveWithObject: true });
      const nuevoDic = dic[2]
        .replace(/\/Width \d+/, `/Width ${info.width}`)
        .replace(/\/Height \d+/, `/Height ${info.height}`)
        .replace(/\/Length \d+/, `/Length ${data.length}`);
      objeto = Buffer.concat([
        Buffer.from(dic[1] + nuevoDic + dic[3], "latin1"),
        data,
        Buffer.from("\nendstream\nendobj\n", "latin1"),
      ]);
      fotos++;
    }
  }
  nuevas.set(n, largo);
  partes.push(objeto);
  largo += objeto.length;
}
if (fotos === 0) frenar(`No hay fotos JPEG de más de ${LADO_MAX} px para achicar`);

let tabla = `xref\n0 ${total}\n0000000000 65535 f \n`;
for (let n = 1; n < total; n++) {
  tabla += nuevas.has(n) ? `${String(nuevas.get(n)).padStart(10, "0")} 00000 n \n` : "0000000000 65535 f \n";
}
partes.push(Buffer.from(`${tabla}${trailer}startxref\n${largo}\n%%EOF\n`, "latin1"));
const resultado = Buffer.concat(partes);

// --- Chequeo: en la Mac, el texto tiene que ser idéntico al del original ----
// (lo lee PDFKit, como Vista Previa). En otro sistema se saltea.
if (process.platform === "darwin") {
  const temporal = join(tmpdir(), `pdf-liviano-${slug}.pdf`);
  await writeFile(temporal, resultado);
  const leer = (archivo) =>
    execFileSync("osascript", ["-l", "JavaScript", "-e", `ObjC.import("PDFKit");
      function run(argv) {
        const d = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(argv[0]));
        return d.pageCount + "\\n" + ObjC.unwrap(d.string);
      }`, archivo], { maxBuffer: 50e6 }).toString();
  const antes = leer(resolve(entrada));
  const despues = leer(temporal);
  await rm(temporal);
  if (antes !== despues) frenar("El texto del PDF cambió al achicarlo");
  console.log(`✓ Mismo texto y mismas páginas que el original (${antes.split("\n")[0]})`);
}

await writeFile(salida, resultado);
const mb = (b) => (b / 1e6).toFixed(1).replace(".", ",");
console.log(`✓ ${fotos} fotos achicadas · ${mb(pdf.length)} MB → ${mb(resultado.length)} MB · public/catalogos/${slug}.pdf`);
