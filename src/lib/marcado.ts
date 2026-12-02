/**
 * Resaltes dentro de un texto de src/data/, para que Nachi los mueva sin
 * tocar componentes (01/12/2026):
 *   **así**              → ExtraBold en tinta (un dato: "1990", "taller de serigrafía")
 *   ==así==              → subrayado amarillo que se dibuja al entrar en pantalla (una idea)
 *   [así](#ancla)        → link dentro del sitio ("#…" o "/…")
 * Lo dibuja <TextoMarcado>. Usar con moderación: tres o cuatro por párrafo como máximo.
 */

export type Parte =
  | { tipo: "texto"; texto: string }
  | { tipo: "negrita"; texto: string }
  | { tipo: "subrayado"; texto: string; orden: number }
  | { tipo: "link"; texto: string; href: string };

const PATRON = /\*\*(.+?)\*\*|==(.+?)==|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Separa el texto en partes: texto común, negrita, subrayado y links. */
export function partesMarcadas(texto: string): Parte[] {
  const partes: Parte[] = [];
  let desde = 0;
  let orden = 0;
  for (const m of texto.matchAll(PATRON)) {
    if (m.index > desde) partes.push({ tipo: "texto", texto: texto.slice(desde, m.index) });
    if (m[1] !== undefined) partes.push({ tipo: "negrita", texto: m[1] });
    else if (m[2] !== undefined) partes.push({ tipo: "subrayado", texto: m[2], orden: orden++ });
    else if (/^[#/]/.test(m[4])) partes.push({ tipo: "link", texto: m[3], href: m[4] });
    // Un link afuera del sitio no se dibuja como link: queda el texto.
    else partes.push({ tipo: "texto", texto: m[3] });
    desde = m.index + m[0].length;
  }
  if (desde < texto.length) partes.push({ tipo: "texto", texto: texto.slice(desde) });
  return partes;
}

/** El texto sin las marcas, para donde no se dibujan (descripciones para Google, por ejemplo). */
export function sinMarcado(texto: string) {
  return partesMarcadas(texto)
    .map((p) => p.texto)
    .join("");
}
