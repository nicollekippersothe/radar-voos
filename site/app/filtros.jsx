"use client";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeftRight, ArrowRight, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { erroDoValor, numero } from "@/lib/entrada";
import { Cidade } from "./cidade";

// 16px no mínimo: abaixo disso o iPhone dá zoom sozinho ao tocar no campo.
const ENTRADA = "h-[44px] rounded-md bg-card px-[1em] text-[max(16px,1em)] md:text-[max(16px,1em)]";

/** Rótulo ligado ao campo. `children` recebe o id do campo e o do rótulo. */
function Campo({ rotulo, erro, children }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-[0.5em]">
      <label id={`${id}-rotulo`} htmlFor={id} className="t-label text-muted-foreground">{rotulo}</label>
      {children({ id, rotuloId: `${id}-rotulo`, erroId: `${id}-erro` })}
      {erro && <p id={`${id}-erro`} role="alert" className="text-[0.85em] text-destructive">{erro}</p>}
    </div>
  );
}

function Escolha({ rotulo, name, valor, opcoes }) {
  return (
    <Campo rotulo={rotulo}>
      {({ id, rotuloId }) => (
        <Select name={name} defaultValue={valor} items={opcoes.map(([v, r]) => ({ value: v, label: r }))}>
          <SelectTrigger id={id} aria-labelledby={`${rotuloId} ${id}`} className={cn(ENTRADA, "h-[44px]! w-full min-w-0")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="start">
            {opcoes.map(([v, r]) => (
              <SelectItem key={v} value={v} className="min-h-[44px] pl-[0.75em] text-[1em]">{r}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Campo>
  );
}

function Dinheiro({ rotulo, valor, erro, onChange }) {
  return (
    <Campo rotulo={rotulo} erro={erro}>
      {({ id, erroId }) => (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-[1em] flex items-center text-muted-foreground" aria-hidden="true">R$</span>
          <Input
            id={id} type="text" name="valor" defaultValue={valor.toLocaleString("pt-BR")} inputMode="numeric" autoComplete="off"
            aria-invalid={erro ? true : undefined} aria-describedby={erro ? erroId : undefined} onChange={onChange}
            className={cn(ENTRADA, "pl-[2.75em] t-num")}
          />
        </div>
      )}
    </Campo>
  );
}

function Data({ rotulo, data, minData, erro, onChange }) {
  return (
    <Campo rotulo={rotulo} erro={erro}>
      {({ id, erroId }) => (
        <Input
          id={id} type="date" name="data" defaultValue={data} min={minData} onChange={onChange}
          aria-invalid={erro ? true : undefined} aria-describedby={erro ? erroId : undefined} className={ENTRADA}
        />
      )}
    </Campo>
  );
}

const FOLGAS = [["0", "Só esse dia"], ["1", "1 dia pra cada lado"], ["2", "2 dias pra cada lado"], ["3", "3 dias pra cada lado"]];

/** De e Pra, com o botão de inverter no meio. A lista de destinos acompanha a origem escolhida. */
function Trecho({ de = "De", pra = "Pra", origem, destino, setOrigem, setDestino, trechos, grupo, erros, setErro }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_44px] gap-x-[0.5em] gap-y-[1em] sm:grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)]">
      <Cidade
        name="origem" rotulo={de} valor={origem} onChange={(c) => { setOrigem(c); setErro("destino", ""); }} grupo={grupo}
        lidas={Object.keys(trechos)} erro={erros.origem} onErro={(t) => setErro("origem", t)}
      />
      <button
        type="button"
        onClick={() => { setOrigem(destino); setDestino(origem); setErro("origem", ""); setErro("destino", ""); }}
        aria-label="Inverter origem e destino"
        className="col-start-2 row-span-2 row-start-1 flex size-[44px] items-center justify-center self-center rounded-full border border-input bg-card outline-none transition-colors hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:row-span-1 sm:mt-[1.4em] sm:self-start"
      >
        <ArrowLeftRight className="size-[1.1em] rotate-90 sm:rotate-0" aria-hidden="true" />
      </button>
      <Cidade
        name="destino" rotulo={pra} valor={destino} onChange={setDestino} grupo={grupo}
        lidas={trechos[origem] || []} erro={erros.destino} onErro={(t) => setErro("destino", t)}
      />
    </div>
  );
}

/** Confere os campos, mostra o erro junto de cada um e leva pros resultados sem recarregar a página. */
function useBusca() {
  const caminho = usePathname();
  const [buscando, setBuscando] = useState(false);
  const enviado = useRef(false); // o estado só muda na próxima pintura; isto segura o clique repetido
  // O botão voltar pode devolver a página congelada no meio do envio.
  useEffect(() => {
    const volta = (e) => { if (e.persisted) { enviado.current = false; setBuscando(false); } };
    window.addEventListener("pageshow", volta);
    return () => window.removeEventListener("pageshow", volta);
  }, []);
  const [erros, setErros] = useState({});
  const setErro = (campo, texto) => setErros((e) => ({ ...e, [campo]: texto }));

  function enviar(ev) {
    ev.preventDefault();
    if (enviado.current) return;
    const form = ev.currentTarget;
    const q = new URLSearchParams(new FormData(form));
    const novos = {};
    if (q.has("origem") && !q.get("origem")) novos.origem = erros.origem || "Escolha de onde você sai.";
    if (q.has("destino") && !q.get("destino")) novos.destino = erros.destino || "Escolha pra onde você vai.";
    if (q.get("origem") && q.get("origem") === q.get("destino")) novos.destino = "Origem e destino são a mesma cidade. Troque um dos dois.";
    if (q.has("valor")) {
      const e = erroDoValor(q.get("valor"));
      if (e) novos.valor = e; else q.set("valor", numero(q.get("valor")));
    }
    const data = form.elements.namedItem("data");
    if (data) {
      if (data.validity.badInput) novos.data = "Essa data não existe. Confira dia e mês.";
      else if (data.validity.rangeUnderflow) novos.data = "Essa data já passou. Escolha de hoje em diante.";
      else if (!data.value && q.get("modo") === "data") novos.data = "Escolha o dia da viagem.";
    }
    setErros(novos);
    if (Object.keys(novos).length) {
      setTimeout(() => form.querySelector("[aria-invalid=true]")?.focus());
      return;
    }
    q.delete("modo");
    for (const [k, v] of [...q]) if (!v) q.delete(k);
    const destino = `${caminho}?${q}`;
    // Mesma busca de novo: o resultado já está na tela, é só levar até ele.
    if (destino === window.location.pathname + window.location.search) {
      const alvo = document.getElementById("resultados");
      alvo?.scrollIntoView();
      alvo?.focus({ preventScroll: true });
      return;
    }
    enviado.current = true;
    setBuscando(true);
    // Navegação completa: com router.push a resposta chegava e a tela às vezes não trocava (Next 15.5 + React 19).
    window.location.assign(`${destino}#resultados`);
  }
  return { enviar, buscando, erros, setErro };
}

function Enviar({ buscando, children }) {
  return (
    <Button
      type="submit" size="lg" aria-disabled={buscando || undefined}
      className="h-auto min-h-[44px] w-full whitespace-normal rounded-md bg-brand px-[1.5em] has-data-[icon=inline-end]:pr-[1.5em] text-[1em] text-brand-foreground hover:bg-brand/90 aria-disabled:cursor-progress sm:w-auto sm:min-w-[12em] sm:justify-self-start"
    >
      {buscando
        ? <><LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> Buscando…</>
        : <>{children} <ArrowRight data-icon="inline-end" aria-hidden="true" /></>}
    </Button>
  );
}

function Formulario({ busca, acao, children }) {
  return (
    <form method="get" onSubmit={busca.enviar} noValidate className="grid grid-cols-1 gap-[1.25em] rounded-lg border bg-card/60 p-[1em] sm:p-[1.5em]">
      {children}
      <Enviar buscando={busca.buscando}>{acao}</Enviar>
      <p role="status" className="sr-only">{busca.buscando ? "Buscando" : ""}</p>
    </form>
  );
}

const PAR = "grid gap-[1em] grid-cols-[repeat(auto-fit,minmax(min(100%,10em),1fr))]";

function Modo({ modo, setModo }) {
  return (
    <fieldset>
      <legend className="t-label mb-[0.5em] text-muted-foreground">Quando</legend>
      <div className="flex w-fit max-w-full flex-wrap gap-0.5 rounded-[24px] bg-muted p-0.5">
        {[["janela", "Próximos dias"], ["data", "Data exata"]].map(([v, r]) => (
          <label key={v} className="flex min-h-[44px] cursor-pointer items-center rounded-full px-[1em] text-[0.95em] font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
            <input type="radio" name="modo" value={v} checked={modo === v} onChange={() => setModo(v)} className="sr-only" />
            {r}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FormHome({ origem: inicial, origens, valor, dias, janelas, data = "", folga = 1, minData }) {
  const busca = useBusca();
  const [origem, setOrigem] = useState(inicial);
  const [modo, setModo] = useState(data ? "data" : "janela");
  return (
    <Formulario busca={busca} acao="Ver destinos">
      <div className="grid grid-cols-1 gap-[1em] sm:grid-cols-2">
        <Cidade name="origem" rotulo="Saindo de" valor={origem} onChange={setOrigem} lidas={origens} erro={busca.erros.origem} onErro={(t) => busca.setErro("origem", t)} />
        <Dinheiro rotulo="Quero gastar até" valor={valor} erro={busca.erros.valor} onChange={() => busca.setErro("valor", "")} />
      </div>
      <div className="grid grid-cols-1 gap-[1em] sm:grid-cols-[auto_1fr] sm:items-end">
        <Modo modo={modo} setModo={setModo} />
        {modo === "janela" ? (
          <Escolha rotulo="Período" name="dias" valor={String(dias)} opcoes={janelas} />
        ) : (
          <div className={PAR}>
            <Data rotulo="Quero ir em" data={data} minData={minData} erro={busca.erros.data} onChange={() => busca.setErro("data", "")} />
            <Escolha rotulo="Posso mexer" name="folga" valor={String(folga)} opcoes={FOLGAS} />
          </div>
        )}
      </div>
    </Formulario>
  );
}

function useTrecho(origem, destino, trechos, busca, grupo) {
  const [o, setOrigem] = useState(origem);
  const [d, setDestino] = useState(destino);
  return { origem: o, destino: d, setOrigem, setDestino, trechos, grupo, erros: busca.erros, setErro: busca.setErro };
}

export function FormDia({ origem, destino, trechos, diretos, data = "", folga = 2, minData }) {
  const busca = useBusca();
  const trecho = useTrecho(origem, destino, trechos, busca);
  const [temData, setTemData] = useState(!!data);
  return (
    <Formulario busca={busca} acao="Comparar dias">
      <Trecho {...trecho} />
      <div className="grid grid-cols-1 gap-[1em] sm:grid-cols-3">
        <Escolha rotulo="Voos" name="diretos" valor={diretos ? "1" : "0"} opcoes={[["1", "Só diretos"], ["0", "Com paradas também"]]} />
        <Data rotulo="Quero ir em (opcional)" data={data} minData={minData} erro={busca.erros.data} onChange={(e) => { setTemData(!!e.target.value); busca.setErro("data", ""); }} />
        {temData && <Escolha rotulo="Comparar com" name="folga" valor={String(folga)} opcoes={FOLGAS.slice(1)} />}
      </div>
    </Formulario>
  );
}

export function FormRota({ origem, destino, trechos, cia, cias, faixa, data, minData }) {
  const busca = useBusca();
  const trecho = useTrecho(origem, destino, trechos, busca, "Com histórico");
  return (
    <Formulario busca={busca} acao="Ver chance de baixar">
      <Trecho {...trecho} />
      <div className="grid grid-cols-1 gap-[1em] sm:grid-cols-3">
        <Data rotulo="Data do voo" data={data} minData={minData} erro={busca.erros.data} onChange={() => busca.setErro("data", "")} />
        <Escolha rotulo="Companhia" name="cia" valor={cia} opcoes={cias} />
        <Escolha rotulo="Horário do voo" name="faixa" valor={faixa} opcoes={[["", "Qualquer hora"], ["madrugada", "Madrugada"], ["manha", "Manhã"], ["tarde", "Tarde"], ["noite", "Noite"]]} />
      </div>
    </Formulario>
  );
}

export function FormPlanejar({ origem, destino, trechos, valor }) {
  const busca = useBusca();
  const trecho = useTrecho(origem, destino, trechos, busca);
  return (
    <Formulario busca={busca} acao="Ver dias que cabem">
      <Trecho {...trecho} de="Saindo de" />
      <div className="grid grid-cols-1 gap-[1em] sm:grid-cols-2">
        <Dinheiro rotulo="Quero gastar até" valor={valor} erro={busca.erros.valor} onChange={() => busca.setErro("valor", "")} />
      </div>
    </Formulario>
  );
}
