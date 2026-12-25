"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";

const LINKS = [
  ["/", "Pra onde", ["origem", "valor", "data", "folga"]],
  ["/planejar", "Orçamento", ["origem", "destino", "valor"]],
  ["/melhor-dia", "Melhor dia", ["origem", "destino", "data", "folga"]],
  ["/relatorio", "Vai baixar?", ["origem", "destino", "data"]],
];

/** Leva a busca atual de uma aba pra outra, pra ninguém escolher a mesma cidade duas vezes. */
function comBusca(href, campos, sp) {
  const q = new URLSearchParams();
  for (const c of campos) if (sp?.get(c)) q.set(c, sp.get(c));
  return q.size ? `${href}?${q}` : href;
}

function Abas({ sp }) {
  const path = usePathname();
  return (
    <nav aria-label="Seções" className="flex w-full flex-wrap items-center justify-between gap-0.5 rounded-[24px] bg-muted p-0.5 sm:w-auto sm:flex-nowrap">
      {LINKS.map(([href, rotulo, campos]) => {
        const ativo = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={comBusca(href, campos, sp)}
            aria-current={ativo ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] flex-auto items-center justify-center whitespace-nowrap rounded-full px-[0.3em] text-[0.85em] min-[350px]:px-[0.5em] font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 sm:px-[1em] sm:text-[0.9em]",
              ativo ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {rotulo}
          </Link>
        );
      })}
    </nav>
  );
}

function AbasComBusca() {
  return <Abas sp={useSearchParams()} />;
}

export function Nav() {
  return <Suspense fallback={<Abas />}><AbasComBusca /></Suspense>;
}
