import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, Info, Plane, RefreshCw, Tag } from "lucide-react";
import { cn } from "@/lib/utils";
import { Chegada } from "./chegada";

export function Secao({ rotulo, titulo, id, acao }) {
  return (
    <div className="mb-[1em] mt-[2.5em] flex flex-wrap items-end justify-between gap-[1em]">
      <div className="flex flex-col gap-[0.5em]">
        {rotulo && <span className="t-label text-muted-foreground">{rotulo}</span>}
        <h2 id={id} tabIndex={id ? -1 : undefined} className="t-h3 outline-none">{titulo}</h2>
        {id === "resultados" && <Chegada alvo={id} />}
      </div>
      {acao}
    </div>
  );
}

export function Vazio({ titulo, texto, acao, id }) {
  return (
    <div className="entra mt-[2.5em] flex flex-col items-start gap-[0.75em] rounded-lg border border-dashed p-[1.5em] sm:p-[2em]">
      <span className="flex size-[2.5em] items-center justify-center rounded-full bg-muted text-muted-foreground"><Plane className="size-[1.25em]" aria-hidden="true" /></span>
      <h2 id={id} tabIndex={id ? -1 : undefined} className="t-h3 outline-none">{titulo}</h2>
      {id === "resultados" && <Chegada alvo={id} />}
      <p className="max-w-[48ch] text-muted-foreground">{texto}</p>
      {acao && <div className="flex flex-wrap gap-[0.5em]">{acao}</div>}
    </div>
  );
}

/** Uma oferta. O nome lido pelo leitor de tela é o próprio texto da linha, mais o destino do link. */
export function Linha({ href, titulo, etiqueta, boa, sinal, detalhe, horario, preco }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="entra group flex min-h-[4.5em] flex-wrap items-center justify-between gap-x-[1em] px-[1em] py-[1em] transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:grid sm:grid-cols-[1fr_auto_auto] sm:px-[1.25em]"
    >
      <span className="flex min-w-0 flex-1 basis-[8em] flex-col gap-[0.25em]">
        <span className="flex flex-wrap items-center gap-x-[0.5em] gap-y-[0.25em] text-[1.15em] font-medium tracking-[-0.02em]">
          {titulo}
          {etiqueta && (
            <Badge variant="secondary" className={cn("rounded-full text-[0.75em] font-medium", boa && "bg-good/12 text-good")}>{etiqueta}</Badge>
          )}
          {sinal && <Sinal {...sinal} />}
        </span>
        <span className="text-[0.85em] text-muted-foreground">{detalhe}<span className="sm:hidden"> · <span className="t-num">{horario}</span></span></span>
      </span>
      <span className="t-num hidden text-[0.9em] text-muted-foreground sm:block">{horario}</span>
      <span className="flex items-center gap-[0.5em]">
        <span className="t-num font-display text-[1.5em] font-semibold tracking-[-0.04em]">{preco}</span>
        <ArrowUpRight className="size-[1em] text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden="true" />
        <span className="sr-only">Abre no Google Voos, em nova aba</span>
      </span>
    </a>
  );
}

export function Erro({ href }) {
  return (
    <div className="mt-[3em] flex flex-col items-start gap-[0.75em] rounded-lg border border-dashed p-[2em]" role="alert">
      <span className="flex size-[2.5em] items-center justify-center rounded-full bg-muted text-muted-foreground"><RefreshCw className="size-[1.25em]" aria-hidden="true" /></span>
      <h2 id="resultados" tabIndex={-1} className="t-h3 outline-none">Não conseguimos carregar os preços</h2>
      <Chegada alvo="resultados" />
      <p className="max-w-[48ch] text-muted-foreground">A fonte dos preços não respondeu agora. Costuma voltar em um minuto, e sua busca continua no lugar.</p>
      <a className="flex min-h-[44px] items-center rounded-md border bg-card px-[1.25em] font-medium hover:bg-muted" href={href}>Tentar de novo</a>
    </div>
  );
}

export function Sinal({ tom, curto }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "rounded-full text-[0.75em] font-medium",
        tom === "bom" && "bg-brand/12 text-brand-texto",
        tom === "espera" && "bg-secondary text-foreground",
        tom === "neutro" && "bg-transparent text-muted-foreground border-border"
      )}
    >
      {curto}
    </Badge>
  );
}

/** Faixa com o preço visto no Aviasales. Link de afiliado, por isso rel="sponsored". */
export function OfertaAviasales({ href, preco, dia, companhia, diferenca }) {
  const mais = diferenca < 0;
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={cn("entra flex min-h-[44px] flex-wrap items-center gap-x-[0.75em] gap-y-[0.25em] px-[1.25em] py-[0.75em] text-[0.9em] transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset", mais ? "bg-muted/40 hover:bg-muted/70" : "bg-brand/8 hover:bg-brand/14")}
    >
      <Tag className="size-[1em] text-brand-texto" aria-hidden="true" />
      <span className="font-medium">Aviasales viu {preco}</span>
      <span className="text-muted-foreground">
        {dia}{companhia ? ` · ${companhia}` : ""}{diferenca ? ` · ${Math.abs(diferenca)}% ${mais ? "mais caro" : "mais barato"} que o Google` : ""}
      </span>
      <span className="ml-auto flex items-center gap-[0.25em] font-medium text-brand-texto">Ver oferta <ArrowUpRight className="size-[1em]" aria-hidden="true" /><span className="sr-only">Abre o Aviasales, em nova aba</span></span>
    </a>
  );
}

export function AvisoAfiliado() {
  return (
    <p className="mt-[1em] max-w-[60ch] text-[0.85em] leading-[1.4] text-muted-foreground">
      Alguns links levam ao Aviasales, nosso parceiro: se você comprar por ele, podemos receber uma comissão, sem custo extra pra você. O preço do Aviasales é o menor visto nas últimas 48 h e pode ter mudado.
    </p>
  );
}

/** Aviso de que o preço mostrado é o da última leitura. Fica junto da lista, onde a pessoa decide. */
export function AvisoPreco({ children }) {
  return (
    <p className="mb-[1em] flex max-w-[68ch] gap-[0.5em] text-[0.95em] leading-[1.4] text-muted-foreground">
      <Info className="mt-[0.2em] size-[1em] shrink-0" aria-hidden="true" />
      <span><b className="font-medium text-foreground">O preço pode ter mudado desde a leitura.</b> {children} Confira o valor final no site de quem vende.</span>
    </p>
  );
}

/** Link com cara de botão secundário, igual em todas as telas. */
export function Acao({ href, children }) {
  return <a className="flex min-h-[44px] items-center rounded-md border border-input bg-card px-[1.25em] font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50" href={href}>{children}</a>;
}

export function plural(n, um, varios) {
  return `${n.toLocaleString("pt-BR")} ${n === 1 ? um : varios}`;
}
