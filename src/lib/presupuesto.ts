/**
 * El presupuesto (el "carrito" sin precios): qué productos, en qué color y
 * cuántos. Vive en el navegador de la persona, en localStorage con una clave
 * versionada. Si el navegador no deja guardar (navegación privada), funciona
 * igual en memoria mientras la página esté abierta.
 *
 * Este archivo no usa React: las operaciones son funciones puras (se prueban
 * en presupuesto.test.ts) y el estado se lee con el hook usePresupuesto.
 */

/** Una línea del presupuesto. color "" quiere decir "A definir". */
export type LineaPresupuesto = { codigo: string; color: string; cantidad: number };

export type EstadoPresupuesto = {
  /** false hasta leer lo guardado (en el servidor, siempre false). */
  listo: boolean;
  lineas: LineaPresupuesto[];
  /** "¿Buscás algo que no está en los catálogos?" */
  otro: string;
  /** Ya se mandó por WhatsApp y no cambió nada desde entonces. */
  enviado: boolean;
  /** Productos guardados que se descartaron al cargar porque ya no están en la web. */
  descartados: number;
};

export const CLAVE = "onwork-presupuesto-v1";
/** Dónde arranca el selector al sumar un producto (no es un mínimo). */
export const CANTIDAD_INICIAL = 1;
export const CANTIDAD_MAXIMA = 99999;
/**
 * Largo máximo del campo "Otro". Alcanza para todas las líneas que están solo
 * en el PDF (Cintas, Llaveros: unos 800 caracteres) y lo que se escriba a mano.
 */
export const OTRO_MAXIMO = 1000;

const VACIO: EstadoPresupuesto = { listo: false, lineas: [], otro: "", enviado: false, descartados: 0 };

// ------------------------------------------------------- operaciones puras

const esLinea = (codigo: string, color: string) => (l: LineaPresupuesto) =>
  l.codigo === codigo && l.color === color;

/** Una cantidad válida: entera, de 1 a 99.999. */
export function normalizarCantidad(n: number) {
  if (!Number.isFinite(n)) return CANTIDAD_INICIAL;
  return Math.min(CANTIDAD_MAXIMA, Math.max(1, Math.round(n)));
}

/** Suma un producto. Si ya está en ese color, se suman las cantidades. */
export function sumar(lineas: LineaPresupuesto[], codigo: string, color = "", cantidad = CANTIDAD_INICIAL) {
  const existe = lineas.find(esLinea(codigo, color));
  if (existe) {
    return lineas.map((l) => (l === existe ? { ...l, cantidad: normalizarCantidad(l.cantidad + cantidad) } : l));
  }
  return [...lineas, { codigo, color, cantidad: normalizarCantidad(cantidad) }];
}

export function cambiarCantidad(lineas: LineaPresupuesto[], codigo: string, color: string, cantidad: number) {
  return lineas.map((l) => (esLinea(codigo, color)(l) ? { ...l, cantidad: normalizarCantidad(cantidad) } : l));
}

/** Cambia el color de una línea. Si ese color ya estaba, las dos líneas se unen. */
export function cambiarColor(lineas: LineaPresupuesto[], codigo: string, color: string, nuevo: string) {
  if (color === nuevo) return lineas;
  const linea = lineas.find(esLinea(codigo, color));
  if (!linea) return lineas;
  const destino = lineas.find(esLinea(codigo, nuevo));
  if (destino) {
    return lineas
      .filter((l) => l !== linea)
      .map((l) => (l === destino ? { ...l, cantidad: normalizarCantidad(l.cantidad + linea.cantidad) } : l));
  }
  return lineas.map((l) => (l === linea ? { ...l, color: nuevo } : l));
}

export function quitar(lineas: LineaPresupuesto[], codigo: string, color: string) {
  return lineas.filter((l) => !esLinea(codigo, color)(l));
}

/** ¿El campo "Otro" ya tiene ese texto? (sin importar mayúsculas) */
export function estaEnOtro(otro: string, texto: string) {
  return otro.toLocaleLowerCase("es").includes(texto.trim().toLocaleLowerCase("es"));
}

/**
 * Suma un texto al campo "Otro", separado por coma y sin repetirlo. Nunca lo
 * corta a mitad de palabra: si no entra, devuelve null (y no se suma).
 */
export function sumarTextoAOtro(otro: string, texto: string) {
  const actual = otro.trim();
  if (!texto.trim() || estaEnOtro(actual, texto)) return actual;
  const nuevo = actual ? `${actual}, ${texto.trim()}` : texto.trim();
  return nuevo.length <= OTRO_MAXIMO ? nuevo : null;
}

/** Descarta las líneas de productos que ya no están en la web. */
export function depurar(lineas: LineaPresupuesto[], validos: ReadonlySet<string>) {
  return lineas.filter((l) => validos.has(l.codigo));
}

/** Versión de lo que se guarda (el "v" del JSON; la clave sigue siendo la misma). */
export const VERSION = 3;

/**
 * Con los catálogos del 24/11/2026 se sumaron productos en el medio de
 * Cuadernos y Oficina, y los que venían después cambiaron de código. Un
 * presupuesto guardado antes (versión 1) se lee con los códigos nuevos, así
 * cada línea sigue siendo el mismo producto (Nachi, 25/11/2026).
 */
const CODIGOS_NUEVOS_V2: Record<string, string> = {
  "OW-CUA-10": "OW-CUA-11", // Arlt
  "OW-CUA-11": "OW-CUA-12", // Sábato
  "OW-CUA-12": "OW-CUA-13", // Lugones
  "OW-CUA-13": "OW-CUA-15", // Ocampo
  "OW-CUA-14": "OW-CUA-17", // Puig
  "OW-CUA-15": "OW-CUA-18", // Quino
  "OW-CUA-16": "OW-CUA-19", // Sarmiento
  "OW-CUA-17": "OW-CUA-20", // Walsh
  "OW-CUA-18": "OW-CUA-21", // Storni Flex
  "OW-CUA-19": "OW-CUA-22", // Fontanarrosa
  "OW-CUA-20": "OW-CUA-23", // Hernández
  "OW-CUA-21": "OW-CUA-24", // Güiraldes
  "OW-CUA-22": "OW-CUA-25", // Saer
  "OW-CUA-23": "OW-CUA-26", // Piglia
  "OW-CUA-24": "OW-CUA-27", // Gelman
  "OW-CUA-25": "OW-CUA-28", // Soriano
  "OW-OFI-18": "OW-OFI-20", // Kavanagh Mini
  "OW-OFI-19": "OW-OFI-21", // Kavanagh
  "OW-OFI-20": "OW-OFI-22", // Gran Kavanagh
  "OW-OFI-21": "OW-OFI-23", // Kavanagh Portalápiz
  "OW-OFI-22": "OW-OFI-24", // Colón
  "OW-OFI-23": "OW-OFI-25", // Cervantes
  "OW-OFI-24": "OW-OFI-26", // Colón Tarjetero
};

/**
 * Con el catálogo de Oficina del 30/11/2026 se sumaron dos mouse pads
 * (Pacífico y Pacífico Ergo) y los productos que venían después se corrieron
 * dos códigos. Colón Tarjetero pasó a llamarse San Miguel.
 */
const CODIGOS_NUEVOS_V3: Record<string, string> = {
  "OW-OFI-17": "OW-OFI-19", // Planetario
  "OW-OFI-18": "OW-OFI-20", // Wulff
  "OW-OFI-19": "OW-OFI-21", // Raggio
  "OW-OFI-20": "OW-OFI-22", // Kavanagh Mini
  "OW-OFI-21": "OW-OFI-23", // Kavanagh
  "OW-OFI-22": "OW-OFI-24", // Gran Kavanagh
  "OW-OFI-23": "OW-OFI-25", // Kavanagh Portalápiz
  "OW-OFI-24": "OW-OFI-26", // Colón
  "OW-OFI-25": "OW-OFI-27", // Cervantes
  "OW-OFI-26": "OW-OFI-28", // San Miguel (antes Colón Tarjetero)
};

/**
 * Los cambios de código en orden, cada uno con la versión que ya lo tiene.
 * Lo guardado con una versión anterior pasa por todos los que le faltan: una
 * línea de la versión 1 pasa primero por el de la 2 y después por el de la 3.
 */
const CAMBIOS_DE_CODIGO: [version: number, codigos: Record<string, string>][] = [
  [2, CODIGOS_NUEVOS_V2],
  [3, CODIGOS_NUEVOS_V3],
];

/** El código de hoy de una línea guardada con la versión `v`. */
function codigoActual(codigo: string, v: number) {
  return CAMBIOS_DE_CODIGO.reduce(
    (actual, [version, codigos]) => (v < version && Object.hasOwn(codigos, actual) ? codigos[actual] : actual),
    codigo,
  );
}

/** Lee lo guardado sin confiar en el formato: si algo no cierra, se descarta. */
type Guardado = Pick<EstadoPresupuesto, "lineas" | "otro" | "enviado">;

export function leerGuardado(texto: string | null): Guardado {
  try {
    const datos = JSON.parse(texto ?? "null");
    // Lo guardado antes de que existiera el "v" también es de la versión 1.
    const v = typeof datos?.v === "number" ? datos.v : 1;
    const lineas = Array.isArray(datos?.lineas)
      ? datos.lineas
          .filter((l: unknown): l is LineaPresupuesto => {
            const x = l as LineaPresupuesto;
            return typeof x?.codigo === "string" && typeof x.color === "string" && typeof x.cantidad === "number";
          })
          .map((l: LineaPresupuesto) => ({
            codigo: codigoActual(l.codigo, v),
            color: l.color,
            cantidad: normalizarCantidad(l.cantidad),
          }))
      : [];
    return { lineas, otro: typeof datos?.otro === "string" ? datos.otro : "", enviado: datos?.enviado === true };
  } catch {
    return { lineas: [], otro: "", enviado: false };
  }
}

// ------------------------------------------------------------------ estado

let estado = VACIO;
let validos: ReadonlySet<string> | null = null;
const oyentes = new Set<() => void>();
const alSumarOyentes = new Set<(sumado: { codigo: string; nombre: string }) => void>();

function leerDelNavegador(): Guardado {
  try {
    return leerGuardado(window.localStorage.getItem(CLAVE));
  } catch {
    return { lineas: [], otro: "", enviado: false };
  }
}

function iniciar() {
  if (estado.listo || typeof window === "undefined") return;
  const guardado = leerDelNavegador();
  const lineas = validos ? depurar(guardado.lineas, validos) : guardado.lineas;
  estado = { listo: true, ...guardado, lineas, descartados: guardado.lineas.length - lineas.length };
  // Si se cambia en otra pestaña, se actualiza acá también.
  window.addEventListener("storage", (e) => {
    if (e.key !== CLAVE) return;
    estado = { ...estado, listo: true, ...leerDelNavegador() };
    oyentes.forEach((f) => f());
  });
}

function actualizar(cambio: Partial<EstadoPresupuesto>) {
  iniciar();
  // Si cambia la lista o el "Otro", ya no es lo que se mandó.
  const cambiaLoEnviado = "lineas" in cambio || "otro" in cambio;
  estado = { ...estado, ...(cambiaLoEnviado && { enviado: false }), ...cambio };
  try {
    window.localStorage.setItem(
      CLAVE,
      JSON.stringify({ v: VERSION, lineas: estado.lineas, otro: estado.otro, enviado: estado.enviado }),
    );
  } catch {
    // Sin localStorage (navegación privada, bloqueado): sigue en memoria.
  }
  oyentes.forEach((f) => f());
}

export const presupuesto = {
  suscribir(oyente: () => void) {
    iniciar();
    oyentes.add(oyente);
    return () => {
      oyentes.delete(oyente);
    };
  },
  leer: () => {
    iniciar();
    return estado;
  },
  leerEnServidor: () => VACIO,

  /**
   * Suma un producto. Con aviso (el nombre del producto), aparece el aviso
   * "Sumaste … al presupuesto" y el contador del header da un salto.
   */
  sumar(codigo: string, color = "", { aviso }: { aviso?: string } = {}) {
    actualizar({ lineas: sumar(estado.lineas, codigo, color) });
    if (aviso) alSumarOyentes.forEach((f) => f({ codigo, nombre: aviso }));
  },
  cambiarCantidad: (codigo: string, color: string, cantidad: number) =>
    actualizar({ lineas: cambiarCantidad(estado.lineas, codigo, color, cantidad) }),
  cambiarColor: (codigo: string, color: string, nuevo: string) =>
    actualizar({ lineas: cambiarColor(estado.lineas, codigo, color, nuevo) }),
  quitar: (codigo: string, color: string) => actualizar({ lineas: quitar(estado.lineas, codigo, color) }),
  cambiarOtro: (otro: string) => actualizar({ otro }),
  /**
   * Suma un texto a "Otro" (una línea que está solo en el PDF, como "Cintas
   * sublimadas (catálogo Cintas e identificación)", o lo buscado que no está
   * en los catálogos), sin repetirlo, y avisa como al sumar un producto. Si no
   * entra, no se suma ni se avisa (devuelve false).
   */
  sumarAOtro(texto: string, { aviso }: { aviso?: string } = {}) {
    iniciar();
    const nuevo = sumarTextoAOtro(estado.otro, texto);
    if (nuevo === null) return false;
    if (nuevo !== estado.otro) actualizar({ otro: nuevo });
    if (aviso) alSumarOyentes.forEach((f) => f({ codigo: "", nombre: aviso }));
    return true;
  },
  vaciar: () => actualizar({ lineas: [], otro: "" }),
  /** Se tocó "Enviar presupuesto por WhatsApp". */
  marcarEnviado: () => actualizar({ enviado: true }),

  /** Los códigos de los productos que están en la web; los demás se descartan. */
  configurarValidos(codigos: string[]) {
    validos = new Set(codigos);
    if (!estado.listo) return; // se depura al leer lo guardado
    const depuradas = depurar(estado.lineas, validos);
    if (depuradas.length !== estado.lineas.length) {
      actualizar({ lineas: depuradas, descartados: estado.descartados + estado.lineas.length - depuradas.length });
    }
  },

  /** Avisa cada vez que se suma un producto desde su tarjeta o su página. */
  alSumar(oyente: (sumado: { codigo: string; nombre: string }) => void) {
    alSumarOyentes.add(oyente);
    return () => {
      alSumarOyentes.delete(oyente);
    };
  },
};
