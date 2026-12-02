"use client";

/**
 * Subrayado amarillo de una idea dentro de un texto (==así== en los datos):
 * el mismo lenguaje que el del titular del hero, pero se dibuja cuando la
 * frase entra en pantalla, de izquierda a derecha y línea por línea si la
 * frase se parte. Si hay varios en un párrafo, salen uno después del otro
 * (orden). Con menos movimiento, o sin JavaScript, ya está dibujado.
 * Ver .subrayado-al-ver en globals.css.
 */

import { useEffect, useRef, useState } from "react";

export default function SubrayadoAlVer({ children, orden = 0 }: { children: string; orden?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visto, setVisto] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setVisto(true);
        observador.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <span
      ref={ref}
      className="subrayado-al-ver"
      data-visto={visto || undefined}
      style={{ "--i": orden } as React.CSSProperties}
    >
      {children}
    </span>
  );
}
