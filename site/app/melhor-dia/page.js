import { nome } from "@/lib/dados";
import { lerCidade } from "@/lib/entrada";
import { Anuncio } from "../anuncio";
import { Compartilhar } from "../compartilhar";
import { dadosDia, referencias, pedirTrecho } from "@/lib/fonte";
import { modelo, veredito } from "@/lib/modelo";
import { Veredito } from "../veredito";
import { reais, intervalo, duracao, paradas, diaCurto, diaLongo, horaLeitura, lidoVoo, linkGoogle, hojeIso, somaDias, distancia, lerData } from "@/lib/formato";
import { FormDia } from "../filtros";
import { Atualizar } from "../atualizar";
import { temApi } from "@/lib/api";
import { Vazio, Acao, Linha, Secao, Erro, OfertaAviasales, AvisoAfiliado, AvisoPreco, plural } from "../blocos";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  return { title: `Melhor dia: ${nome(lerCidade(sp.origem, "SAO"))} → ${nome(lerCidade(sp.destino, "FLN"))}`, description: "Compare o menor preço de cada dia num trecho." };
}

const AVISO_PEDIDO = {
  na_fila: ["Entrou na fila", "Ainda não líamos esse trecho. O primeiro preço costuma chegar em até 30 minutos. Volte aqui depois."],
  vigiado: ["Já estamos lendo esse trecho", "A primeira leitura está a caminho. Atualize em alguns minutos."],
  cheio: ["A fila de novos trechos está cheia", "Estamos no limite de trechos novos por enquanto. Tente de novo amanhã ou escolha um trecho que já aparece na lista."],
};

export default async function MelhorDia({ searchParams }) {
  const sp = await searchParams;
  const origem = lerCidade(sp.origem, "SAO");
  const destino = lerCidade(sp.destino, "FLN");
  const soDiretos = sp.diretos !== "0";
  const hoje = hojeIso();
  const { data, folga } = lerData(sp, 2);
  const [{ dias, diaSel, todosDoDia, trechos, lidoEm, erro }, m] = await Promise.all([
    dadosDia({ origem, destino, soDiretos, dia: sp.dia || data || undefined }),
    modelo(),
  ]);
  const refs = await referencias(origem, destino);
  const pedido = !erro && dias.length === 0 && origem !== destino ? await pedirTrecho(origem, destino) : null;
  const refDia = refs.find((x) => x.data_voo === diaSel);
  const menor = dias.length ? Math.min(...dias.map((d) => d.preco)) : 0;
  const maior = dias.length ? Math.max(...dias.map((d) => d.preco)) : 1;
  const mostrarTodos = sp.todos === "1";
  const voosDoDia = mostrarTodos ? todosDoDia : todosDoDia.slice(0, 10);
  const base = `?origem=${origem}&destino=${destino}&diretos=${soDiretos ? 1 : 0}${data ? `&data=${data}&folga=${folga}` : ""}`;
  // Comparação com a data que a pessoa quer: um item por dia da janela (data ± folga).
  const precoDoDia = new Map(dias.map((d) => [d.data_voo, d.preco]));
  const precoQuero = data ? precoDoDia.get(data) : undefined;
  const janela = data
    ? Array.from({ length: 2 * folga + 1 }, (_, i) => somaDias(data, i - folga))
        .filter((d) => d >= hoje)
        .map((d) => ({ data_voo: d, preco: precoDoDia.get(d) }))
    : [];
  const comPreco = janela.filter((j) => j.preco !== undefined);
  const melhorJanela = comPreco.length ? comPreco.reduce((a, b) => (b.preco < a.preco ? b : a)) : null;
  const economia = melhorJanela && precoQuero !== undefined ? precoQuero - melhorJanela.preco : 0;
  const diaMaisBarato = dias.find((d) => d.preco === menor);

  return (
    <>
      <section className="mb-[1.5em] flex flex-col gap-[0.75em]">
        <h1 className="t-display">Qual dia é mais barato?</h1>
        <p className="t-lead max-w-[52ch] text-muted-foreground">Escolha o trecho e veja o menor preço de cada dia.</p>
      </section>

      <FormDia
        key={base}
        origem={origem} destino={destino} trechos={trechos}
        diretos={soDiretos}
        data={data} folga={folga} minData={hoje}
      />

      {!erro && temApi() && origem !== destino && <Atualizar origem={origem} destino={destino} />}
      <Anuncio>{erro ? "Não conseguimos carregar os preços." : origem === destino ? "Origem e destino são a mesma cidade." : dias.length ? `${nome(origem)} pra ${nome(destino)}: ${plural(dias.length, "dia com preço", "dias com preço")}, a partir de ${reais(menor)}.` : `Sem preços lidos de ${nome(origem)} pra ${nome(destino)}.`}</Anuncio>

      {erro ? (
        <Erro href={base} />
      ) : origem === destino ? (
        <Vazio id="resultados" titulo="Origem e destino são a mesma cidade" texto="Troque um dos dois no formulário acima pra comparar os dias." />
      ) : dias.length === 0 ? (
        <Vazio
          id="resultados"
          titulo={AVISO_PEDIDO[pedido] ? `${nome(origem)} → ${nome(destino)}: ${AVISO_PEDIDO[pedido][0].toLowerCase()}` : `Sem preços de ${nome(origem)} → ${nome(destino)}`}
          texto={AVISO_PEDIDO[pedido] ? AVISO_PEDIDO[pedido][1] : soDiretos ? "Não temos voo direto lido nesse trecho. Pode haver opção com parada." : "Ainda não lemos esse trecho. Tente outra cidade por perto ou veja pra onde dá pra ir."}
          acao={
            <>
              {soDiretos && <Acao href={`${base.replace("diretos=1", "diretos=0")}#resultados`}>Incluir voos com parada</Acao>}
              <Acao href={`/?origem=${origem}`}>Ver destinos saindo de {nome(origem)}</Acao>
            </>
          }
        />
      ) : (
        <>
          <Secao
            id="resultados"
            rotulo={`Mais barato de ${nome(origem)} → ${nome(destino)}`}
            titulo={`${reais(menor)}, ${diaMaisBarato ? diaLongo(diaMaisBarato.data_voo) : ""}`}
            acao={<Compartilhar titulo={`${nome(origem)} → ${nome(destino)}: melhor dia. Radar de Voos`} />}
          />

          {data && (
            <>
              <Secao rotulo={`${diaLongo(data)} ± ${folga} ${folga === 1 ? "dia" : "dias"}`} titulo="Quanto muda se eu mexer na data" />
              <p className="-mt-[0.5em] mb-[1em] max-w-[62ch] text-[0.95em]">
                {precoQuero === undefined
                  ? `Não temos voo lido pra ${diaLongo(data)} nesse trecho.${melhorJanela ? ` O mais barato por perto é ${diaLongo(melhorJanela.data_voo)} (${distancia(melhorJanela.data_voo, data)}), por ${reais(melhorJanela.preco)}.` : " Tente mais dias de folga."}`
                  : economia > 0
                    ? `Em ${diaLongo(melhorJanela.data_voo)} (${distancia(melhorJanela.data_voo, data)}) sai por ${reais(melhorJanela.preco)}, ${reais(economia)} a menos que no dia que você quer (${reais(precoQuero)}).`
                    : `O dia que você quer (${reais(precoQuero)}) já é o mais barato desses ${comPreco.length} dias com preço.`}
              </p>
              <ol className="entra grid gap-[0.5em] sm:grid-cols-[repeat(auto-fit,minmax(8.5em,1fr))]">
                {janela.map((j) => {
                  const quero = j.data_voo === data;
                  const melhor = melhorJanela && j.data_voo === melhorJanela.data_voo && economia > 0;
                  const delta = precoQuero !== undefined && j.preco !== undefined ? j.preco - precoQuero : null;
                  return (
                    <li key={j.data_voo}>
                      <a
                        href={`${base}&dia=${j.data_voo}#voos-do-dia`}
                        className={cn(
                          "flex min-h-[44px] flex-col gap-[0.25em] rounded-lg border bg-card p-[0.75em] transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                          quero && "border-foreground", melhor && "border-brand"
                        )}
                      >
                        <span className="t-label text-muted-foreground">{quero ? "Seu dia" : distancia(j.data_voo, data)}</span>
                        <span className="text-[0.9em]">{diaCurto(j.data_voo)}</span>
                        <span className={cn("t-num font-display text-[1.3em] font-semibold tracking-[-0.03em]", melhor && "text-brand-texto")}>{j.preco === undefined ? "sem preço" : reais(j.preco)}</span>
                        {delta !== null && !quero && (
                          <span className={cn("t-num text-[0.85em]", delta < 0 ? "text-good" : "text-muted-foreground")}>
                            {delta === 0 ? "igual ao seu dia" : `${delta < 0 ? "−" : "+"}${reais(Math.abs(delta))}`}
                          </span>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          <Secao rotulo={plural(dias.length, "dia com preço", "dias com preço")} titulo="Preço por dia do voo" />
          <AvisoPreco>Toque no dia pra ver os voos dele. Os próximos 3 dias são lidos a cada 30 minutos; os outros, uma vez por dia{lidoEm ? ` (última leitura ${horaLeitura(lidoEm)})` : ""}.</AvisoPreco>
          <ol className="entra flex flex-col gap-[0.25em] rounded-lg border bg-card p-[0.75em]">
            {dias.map((d) => {
              const sel = d.data_voo === diaSel;
              const top = d.preco === menor;
              return (
                <li key={d.data_voo} className="flex flex-wrap items-center gap-[0.25em]">
                  <a
                    href={`${base}&dia=${d.data_voo}#voos-do-dia`}
                    aria-current={sel ? "true" : undefined}
                    className={cn(
                      "grid min-w-0 flex-1 basis-[11.5em] min-h-[44px] grid-cols-[minmax(0,5.5em)_1fr_auto] items-center gap-[0.75em] rounded-md px-[0.75em] py-[0.5em] transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      sel && "bg-muted"
                    )}
                  >
                    <span className={cn("text-[0.9em]", top || d.data_voo === data ? "font-medium text-foreground" : "text-muted-foreground")}>{diaCurto(d.data_voo)}{d.data_voo === data && <span className="block text-[0.8em] text-brand-texto">seu dia</span>}</span>
                    <span className="h-[0.75em] overflow-hidden rounded-sm bg-muted">
                      <i className={cn("block h-full rounded-sm", top ? "bg-brand" : "bg-foreground/70")} style={{ width: `${Math.max(4, (100 * d.preco) / maior)}%` }} />
                    </span>
                    <span className={cn("t-num font-display text-[1.1em] font-semibold tracking-[-0.03em]", top && "text-brand-texto")}>{reais(d.preco)}{top && <span className="sr-only"> (mais barato)</span>}</span>
                  </a>
                  <a
                    href={linkGoogle(origem, destino, d.data_voo)}
                    target="_blank"
                    rel="noopener"
                    className="flex min-h-[44px] shrink-0 items-center gap-[0.25em] rounded-md px-[0.75em] text-[0.85em] font-medium text-brand-texto hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Google <ArrowUpRight className="size-[1em]" aria-hidden="true" /><span className="sr-only">Voos em {diaCurto(d.data_voo)}, abre em nova aba</span>
                  </a>
                </li>
              );
            })}
          </ol>

          {voosDoDia.length > 0 && (
            <>
              <Secao id="voos-do-dia" rotulo="Voos do dia" titulo={diaLongo(diaSel)} />
              <Veredito m={m} voo={voosDoDia[0]} />
              <div className="divide-y overflow-hidden rounded-lg border bg-card">
                {refDia && (
                  <OfertaAviasales
                    href={refDia.link}
                    preco={reais(refDia.referencia)}
                    dia={diaCurto(refDia.data_voo)}
                    companhia={refDia.companhia}
                    diferenca={voosDoDia[0] ? Math.round((100 * (voosDoDia[0].preco - refDia.referencia)) / voosDoDia[0].preco) : 0}
                  />
                )}
                {voosDoDia.map((v, i) => (
                  <Linha
                    key={i}
                    href={linkGoogle(v.origem, v.destino, v.data_voo)}
                    titulo={v.companhia}
                    etiqueta={v.paradas === 0 ? "direto" : paradas(v.paradas)}
                    boa={v.paradas === 0}
                    sinal={veredito(m, v)}
                    detalhe={`${duracao(v.duracao_min)} · ${lidoVoo(v, lidoEm)}`}
                    horario={intervalo(v.h_saida, v.h_chegada)}
                    preco={reais(v.preco)}
                  />
                ))}
              </div>
              {todosDoDia.length > voosDoDia.length && (
                <div className="mt-[1em]">
                  <a href={`${base}&dia=${diaSel}&todos=1#voos-do-dia`} className="inline-flex min-h-[44px] items-center rounded-full border bg-card px-[1em] py-[0.25em] text-[0.9em] font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                    Ver todos os {todosDoDia.length} voos
                  </a>
                </div>
              )}
            </>
          )}
        </>
      )}

      {refs.length > 0 && <AvisoAfiliado />}
    </>
  );
}
