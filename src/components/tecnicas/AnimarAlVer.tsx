"use client";

/**
 * Lista de tarjetas de técnicas que anima cada pictograma cuando su tarjeta
 * entra en pantalla (una vez). Marca cada <li> con data-anim: "espera" (el
 * pictograma queda en su primer cuadro) y, al verse, "corre". Con menos
 * movimiento no marca nada y se ven quietas y completas.
 *
 * En el celular las tarjetas van en carrusel (crítica del 01/12/2026):
 * - abajo, un contador "1 / 9" para saber cuántas hay y en cuál estás;
 * - si se desliza rápido y una tarjeta queda atrás sin verse, pasa directo a
 *   su dibujo final (antes quedaba congelada en el primer cuadro);
 * - la lista recibe el foco del teclado solo cuando se desliza: en la grilla
 *   de la compu no hay nada que mover.
 */

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useMenosMovimiento } from "@/lib/useMenosMovimiento";
import { cn } from "@/lib/utils";

export default function AnimarAlVer({
  children,
  className,
  etiqueta,
}: {
  children: ReactNode;
  className?: string;
  /** Nombre de la lista para el lector de pantalla (en el celular se desliza). */
  etiqueta: string;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useMenosMovimiento();
  const total = Children.count(children);
  const [desliza, setDesliza] = useState(false);
  const [actual, setActual] = useState(1);

  // Animación de cada pictograma al verse.
  useEffect(() => {
    const lista = ref.current;
    if (!lista || reduce) return;
    const tarjetas = [...lista.querySelectorAll<HTMLElement>(":scope > li")];
    const observador = new IntersectionObserver(
      (entradas) => {
        const vistas = entradas
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort((a, b) => tarjetas.indexOf(a) - tarjetas.indexOf(b));
        for (const t of vistas) {
          t.dataset.anim = "corre";
          observador.unobserve(t);
          // Las que quedaron atrás sin verse pasan a su dibujo final.
          for (const previa of tarjetas.slice(0, tarjetas.indexOf(t))) {
            if (previa.dataset.anim !== "espera") continue;
            delete previa.dataset.anim;
            observador.unobserve(previa);
          }
        }
      },
      { threshold: 0.55 },
    );
    for (const t of tarjetas) {
      if (t.dataset.anim === "corre") continue;
      t.dataset.anim = "espera";
      observador.observe(t);
    }
    return () => observador.disconnect();
  }, [reduce]);

  // ¿Se desliza (celular)? ¿En qué tarjeta está?
  useEffect(() => {
    const lista = ref.current;
    if (!lista) return;
    const medir = () => {
      const max = lista.scrollWidth - lista.clientWidth;
      setDesliza(max > 2);
      const [primera, segunda] = lista.children as HTMLCollectionOf<HTMLElement>;
      if (!primera || !segunda) return;
      const paso = segunda.offsetLeft - primera.offsetLeft;
      const n = lista.children.length;
      setActual(lista.scrollLeft >= max - 2 ? n : Math.min(n, Math.round(lista.scrollLeft / paso) + 1));
    };
    medir();
    lista.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      lista.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  return (
    <>
      <ul ref={ref} aria-label={etiqueta} tabIndex={desliza ? 0 : undefined} className={cn("tecnicas-lista", className)}>
        {children}
      </ul>
      {desliza && (
        // El lector de pantalla ya sabe cuántas son por la lista: el contador es para la vista.
        <p aria-hidden="true" className="mt-5 font-display text-sm font-bold tracking-wide text-ow-paper/60 tabular-nums">
          {actual} / {total}
        </p>
      )}
    </>
  );
}
