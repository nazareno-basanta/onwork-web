/** "Botellas y vasos térmicos" → "botellas-y-vasos-termicos" (para ids y links). */
export function aSlug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** "2026-12-01" → "1 de diciembre de 2026". */
export function fechaLarga(fecha: string) {
  return new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${fecha}T00:00:00Z`),
  );
}

/** Une clases de Tailwind ignorando las vacías: cn("a", cond && "b"). */
export function cn(...clases: (string | false | null | undefined)[]) {
  return clases.filter(Boolean).join(" ");
}

/**
 * Sin viudas: une las dos últimas palabras con un espacio duro (U+00A0),
 * así la última palabra de un párrafo o titular nunca queda sola en una línea.
 * No las une si el texto tiene solo dos palabras o si juntas son muy largas:
 * en el celular quedarían más anchas que la pantalla.
 */
export function sinViuda(texto: string) {
  const palabras = texto.split(" ");
  if (palabras.length < 3) return texto;
  const ultimas = palabras.slice(-2).join(" ");
  if (ultimas.length > 18) return texto;
  return `${palabras.slice(0, -2).join(" ")} ${palabras.at(-2)} ${palabras.at(-1)}`;
}

/**
 * Marcadores pendientes: lo que está [entre corchetes] en src/data/ es un dato
 * o un texto que falta. Se ven mientras trabajamos (npm run dev) y nunca en la
 * web publicada, para que Google no los indexe. La lista completa sale con
 * npm run marcadores.
 */
export const mostrarMarcadores = process.env.NODE_ENV !== "production";

// Un link de los textos marcados, [texto](#ancla), no es un marcador (ver lib/marcado.ts).
const MARCADOR = /\s*\[[^\]]*\](?!\()/g;

/** ¿Tiene algún marcador pendiente? */
export function tieneMarcador(texto?: string) {
  return !!texto && /\[[^\]]*\](?!\()/.test(texto);
}

/**
 * En la web publicada saca los marcadores; mientras trabajamos los deja. Solo
 * para titulares y textos para Google; los párrafos van con textoWeb.
 */
export function sinMarcadores(texto: string) {
  return mostrarMarcadores ? texto : texto.replace(MARCADOR, "").trim();
}

/**
 * Texto de src/data listo para la web, sin viudas. Un texto con algún
 * marcador ("[dato]", "[confirmar]") todavía no está confirmado: mientras
 * trabajamos se ve con el marcador y en la web publicada no se muestra entero
 * (devuelve null), así nunca se publica como hecho la mitad de una frase.
 */
export function textoWeb(texto?: string) {
  if (!texto) return null;
  if (!mostrarMarcadores && tieneMarcador(texto)) return null;
  return sinViuda(texto);
}
