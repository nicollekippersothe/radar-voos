"use client";
import { useState } from "react";
import { Link2, Check } from "lucide-react";

/** Salva o link da busca atual: copia o endereço (que já leva origem, valor, data e folga). */
export function Compartilhar({ titulo = "Radar de Voos" }) {
  const [estado, setEstado] = useState("");
  const avisar = (e) => { setEstado(e); setTimeout(() => setEstado(""), 2500); };

  async function acionar() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      avisar("ok");
    } catch {
      // Sem permissão de área de transferência (página sem HTTPS, navegador antigo): usa a folha nativa.
      try {
        if (navigator.share) await navigator.share({ title: titulo, url });
        else avisar("erro");
      } catch { /* a pessoa fechou a folha */ }
    }
  }

  return (
    <button
      type="button"
      onClick={acionar}
      className="inline-flex min-h-[44px] items-center gap-[0.5em] self-start rounded-full border bg-card px-[1em] text-[0.9em] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {estado === "ok" ? <Check className="size-[1em] text-good" aria-hidden="true" /> : <Link2 className="size-[1em]" aria-hidden="true" />}
      <span aria-live="polite">
        {estado === "ok" ? "Link salvo. É só colar onde quiser" : estado === "erro" ? "Não deu pra copiar. Copie da barra do navegador" : "Salvar link desta busca"}
      </span>
    </button>
  );
}
