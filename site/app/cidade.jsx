"use client";
import { useId, useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { LISTA, porCodigo, buscar } from "@/lib/cidades";
import { cn } from "@/lib/utils";

const CAMPO = "h-[44px] w-full min-w-0 rounded-md border border-input bg-card px-[1em] text-[max(16px,1em)] outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

/**
 * Cidade com digitação: aceita cidade, estado, UF ou aeroporto, com ou sem acento.
 * `lidas` são os códigos que já têm dado; vêm primeiro na lista, cada grupo em ordem alfabética.
 */
export function Cidade({ name, rotulo, valor, onChange, lidas = [], grupo = "Com preço lido", erro, onErro }) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const achadas = buscar(texto);
  const tem = new Set(lidas);
  const agrupar = (cs) => [
    { value: grupo, items: cs.filter((c) => tem.has(c.codigo)) },
    { value: tem.size ? "Outras cidades" : "Cidades", items: cs.filter((c) => !tem.has(c.codigo)) },
  ].filter((g) => g.items.length);

  function fechar(aberto, detalhe) {
    if (aberto) return;
    // Saiu do campo sem escolher: se só uma cidade serve, é ela. Se não, pergunta em vez de adivinhar.
    if (texto.trim() && detalhe.reason !== "item-press" && detalhe.reason !== "escape-key") {
      if (achadas.length === 1) { onChange(achadas[0].codigo); onErro(""); }
      else {
        onChange("");
        onErro(achadas.length ? `“${texto.trim()}” serve pra ${achadas.length} cidades. Escolha uma da lista.` : `Não achamos “${texto.trim()}”. Tente a cidade, o estado ou a sigla.`);
      }
    }
    setTexto("");
  }

  return (
    <div className="flex min-w-0 flex-col gap-[0.5em]">
      <label htmlFor={id} className="t-label text-muted-foreground">{rotulo}</label>
      <Combobox.Root
        items={agrupar(LISTA)}
        filteredItems={agrupar(achadas)}
        value={porCodigo[valor] || null}
        onValueChange={(c) => { if (c) { onChange(c.codigo); onErro(""); } }}
        onInputValueChange={(v, d) => { if (d.reason === "input-change") setTexto(v); }}
        onOpenChange={fechar}
        itemToStringLabel={(c) => c.nome}
        isItemEqualToValue={(a, b) => a.codigo === b.codigo}
        autoHighlight
      >
        <div className="relative">
          <Combobox.Input
            id={id}
            placeholder="Cidade ou estado"
            autoComplete="off"
            aria-invalid={erro ? true : undefined}
            aria-describedby={erro ? `${id}-erro` : undefined}
            onFocus={(e) => e.currentTarget.select()}
            // O toque solta a seleção depois do foco. Sem isto, digitar emenda no nome que já estava lá.
            onClick={(e) => { if (!texto) e.currentTarget.select(); }}
            className={cn(CAMPO, "pr-[2.75em]")}
          />
          <Combobox.Trigger aria-label={`Abrir lista: ${rotulo}`} className="absolute inset-y-0 right-0 flex w-[44px] items-center justify-center text-muted-foreground">
            <ChevronDownIcon className="size-[1.1em]" aria-hidden="true" />
          </Combobox.Trigger>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={4} align="start" className="z-50">
            <Combobox.Popup className="max-h-[min(20em,var(--available-height))] w-(--anchor-width) min-w-[15em] max-w-(--available-width) overflow-y-auto overscroll-contain rounded-lg bg-popover p-[0.25em] text-popover-foreground shadow-md ring-1 ring-foreground/15">
              <Combobox.Empty className="px-[0.75em] py-[0.75em] text-[0.95em] text-muted-foreground empty:hidden">
                Nenhuma cidade com esse nome. Tente o estado ou a sigla.
              </Combobox.Empty>
              <Combobox.List>
                {(g) => (
                  <Combobox.Group key={g.value} items={g.items}>
                    <Combobox.GroupLabel className="t-label px-[0.75em] pb-[0.25em] pt-[0.75em] text-muted-foreground">{g.value}</Combobox.GroupLabel>
                    <Combobox.Collection>
                      {(c) => (
                        <Combobox.Item key={c.codigo} value={c} className="flex min-h-[44px] cursor-default select-none items-center gap-[0.5em] rounded-md px-[0.75em] outline-none data-highlighted:bg-accent">
                          <span>{c.nome}</span>
                          <span className="text-[0.85em] text-muted-foreground">{c.uf}</span>
                          <Combobox.ItemIndicator className="ml-auto"><CheckIcon className="size-[1em]" aria-hidden="true" /></Combobox.ItemIndicator>
                        </Combobox.Item>
                      )}
                    </Combobox.Collection>
                  </Combobox.Group>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
      <input type="hidden" name={name} value={valor} />
      {erro && <p id={`${id}-erro`} role="alert" className="text-[0.85em] text-destructive">{erro}</p>}
    </div>
  );
}
