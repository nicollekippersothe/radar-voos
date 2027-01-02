"use client";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Datas em texto AAAA-MM-DD, sempre ao meio-dia UTC, pra nunca escorregar de dia por fuso.
const paraData = (iso) => new Date(`${iso}T12:00:00Z`);
export const soma = (iso, n) => { const d = paraData(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmt = (iso, opts) => paraData(iso).toLocaleDateString("pt-BR", { timeZone: "UTC", ...opts });
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const curto = (iso) => fmt(iso, { day: "2-digit", month: "2-digit" });
const limitar = (iso, min, max) => (iso < min ? min : iso > max ? max : iso);

const SETA = "flex size-[44px] shrink-0 items-center justify-center rounded-md outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30";

function Grade({ valor, folga, min, max, opcional, onEscolher, onFechar }) {
  const [foco, setFoco] = useState(limitar(valor || min, min, max));
  const caixa = useRef(null);
  const focar = useRef(true); // só abre e seta do teclado puxam o foco; trocar de mês no botão não
  const mes = foco.slice(0, 7);
  const primeiro = `${mes}-01`;
  const total = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate();
  const ultimo = soma(primeiro, total - 1);
  const de = valor && soma(valor, -folga);
  const ate = valor && soma(valor, folga);
  const nomeMes = fmt(primeiro, { month: "long", year: "numeric" });

  useEffect(() => { caixa.current?.scrollIntoView({ block: "nearest" }); }, []);
  useEffect(() => {
    if (!focar.current) return;
    focar.current = false;
    caixa.current?.querySelector('[data-dia][tabindex="0"]')?.focus();
  }, [foco]);

  function tecla(e) {
    const passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!passo) return;
    e.preventDefault();
    const alvo = limitar(soma(foco, passo), min, max);
    if (alvo === foco) return;
    focar.current = true;
    setFoco(alvo);
  }

  return (
    <div
      ref={caixa} role="dialog" aria-label="Escolher o dia"
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); onFechar(); } }}
      className="absolute left-0 top-[calc(100%+0.5em)] z-30 w-[min(21.5em,calc(100vw-3.5rem))] scroll-mb-[1em] rounded-lg border bg-popover p-[0.5em] text-popover-foreground shadow-lg"
    >
      <div className="mb-[0.25em] flex items-center justify-between">
        <button type="button" disabled={primeiro <= min} onClick={() => setFoco(limitar(soma(primeiro, -1), min, max))} aria-label="Mês anterior" className={SETA}>
          <ChevronLeft className="size-[1.25em]" aria-hidden="true" />
        </button>
        <span className="text-center font-medium" aria-live="polite">{cap(nomeMes)}</span>
        <button type="button" disabled={ultimo >= max} onClick={() => setFoco(limitar(soma(ultimo, 1), min, max))} aria-label="Próximo mês" className={SETA}>
          <ChevronRight className="size-[1.25em]" aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[0.75em] text-muted-foreground" aria-hidden="true">
        {["D", "S", "T", "Q", "Q", "S", "S"].map((l, i) => <span key={i} className="py-[0.25em]">{l}</span>)}
      </div>
      <div role="group" aria-label={nomeMes} onKeyDown={tecla} className="grid grid-cols-7">
        {Array.from({ length: total }, (_, i) => {
          const d = soma(primeiro, i);
          const fora = d < min || d > max;
          const sel = d === valor;
          const perto = !sel && !fora && valor && d >= de && d <= ate;
          return (
            <button
              key={d} type="button" data-dia disabled={fora} tabIndex={d === foco ? 0 : -1}
              aria-pressed={sel} aria-label={fmt(d, { weekday: "long", day: "numeric", month: "long" })}
              onClick={() => onEscolher(d)}
              style={i === 0 ? { gridColumnStart: paraData(d).getUTCDay() + 1 } : undefined}
              className={cn(
                "t-num flex h-[44px] items-center justify-center rounded-md text-[0.95em] outline-none focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/60",
                fora && "opacity-40",
                !fora && !sel && "hover:bg-muted",
                perto && "bg-muted underline underline-offset-4",
                sel && "bg-foreground font-semibold text-background"
              )}
            >{i + 1}</button>
          );
        })}
      </div>
      <div className="mt-[0.25em] flex flex-wrap items-center justify-between gap-x-[1em] px-[0.5em] text-[0.85em]">
        <p className="py-[0.5em] text-muted-foreground">Dá pra escolher até {curto(max)}.</p>
        {opcional && valor && <button type="button" onClick={() => onEscolher("")} className="min-h-[44px] font-medium underline underline-offset-4">Tirar a data</button>}
      </div>
    </div>
  );
}

/** Botão com a data escrita em português que abre o calendário. Manda `data` no formulário. */
export function Calendario({ id, rotuloId, erroId, erro, valor, onChange, folga = 0, min, opcional, className }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  const botao = useRef(null);
  const limite = soma(min, 90);
  const max = valor > limite ? valor : limite;
  const fechar = () => { setAberto(false); botao.current?.focus(); };

  useEffect(() => {
    if (!aberto) return;
    const fora = (e) => { if (!raiz.current?.contains(e.target)) setAberto(false); };
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto]);

  return (
    <div ref={raiz} className="relative" onBlur={(e) => { if (e.relatedTarget && !raiz.current.contains(e.relatedTarget)) setAberto(false); }}>
      <button
        ref={botao} id={id} type="button" aria-haspopup="dialog" aria-expanded={aberto} aria-labelledby={`${rotuloId} ${id}`}
        aria-describedby={erro ? erroId : undefined} data-erro={erro ? true : undefined}
        onClick={() => setAberto((a) => !a)}
        className={cn(className, "flex h-auto min-h-[44px] w-full items-center justify-between gap-[0.5em] border border-input text-left outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-erro:border-destructive")}
      >
        <span className={cn(!valor && "text-muted-foreground")}>
          {valor ? cap(fmt(valor, { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "")) : "Escolher dia"}
        </span>
        <CalendarDays className="size-[1.1em] shrink-0 text-muted-foreground" aria-hidden="true" />
      </button>
      <input type="hidden" name="data" value={valor} />
      {aberto && <Grade valor={valor} folga={folga} min={min} max={max} opcional={opcional} onEscolher={(d) => { onChange(d); fechar(); }} onFechar={fechar} />}
    </div>
  );
}
