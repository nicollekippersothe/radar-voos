"use client";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

/** Botão de voltar no fim da página. Volta pra tela anterior do site; vindo de link direto, vai pro início. */
export function Voltar() {
  const router = useRouter();
  function voltar() {
    let doSite = false;
    try { doSite = !!document.referrer && new URL(document.referrer).origin === window.location.origin; } catch {}
    if (doSite && window.history.length > 1) router.back();
    else router.push("/");
  }
  return (
    <div className="mt-[3em] border-t pt-[1.5em]">
      <button
        type="button"
        onClick={voltar}
        className="inline-flex min-h-[44px] items-center gap-[0.5em] rounded-full border bg-card px-[1.25em] text-[0.95em] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ArrowLeft className="size-[1em]" aria-hidden="true" /> Voltar
      </button>
    </div>
  );
}
