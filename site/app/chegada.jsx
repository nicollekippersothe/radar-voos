"use client";
import { useEffect } from "react";

/** Quem chega pela busca (#resultados) cai no resultado, com foco nele. O conteúdo chega em partes, então o navegador sozinho às vezes perde o alvo. */
export function Chegada({ alvo }) {
  useEffect(() => {
    if (window.location.hash !== `#${alvo}`) return;
    const [entrada] = performance.getEntriesByType("navigation");
    if (entrada && entrada.type !== "navigate") return; // recarregar e voltar mantêm a posição de quem lia
    const el = document.getElementById(alvo);
    el?.scrollIntoView();
    el?.focus({ preventScroll: true });
  }, [alvo]);
  return null;
}
