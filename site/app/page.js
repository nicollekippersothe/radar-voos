import { nome, ORIGENS_90D } from "@/lib/dados";
import { lerCidade, lerValor, VALOR_MAX } from "@/lib/entrada";
import { temApi } from "@/lib/api";
import { Anuncio } from "./anuncio";
import { dadosHome, referencias, melhorReferencia } from "@/lib/fonte";
import { modelo, veredito } from "@/lib/modelo";
import { reais, intervalo, duracao, paradas, diaCurto, diaLongo, horaLeitura, lidoCurto, lidoVoo, linkGoogle, hojeIso, somaDias, distancia, lerData } from "@/lib/formato";
import { oportunidades } from "@/lib/oportunidades";
import { FormHome } from "./filtros";
import { Compartilhar } from "./compartilhar";
import { Vazio, Acao, Linha, Secao, Erro, OfertaAviasales, AvisoAfiliado, AvisoPreco, plural } from "./blocos";
import { Fragment } from "react";
import { CalendarDays } from "lucide-react";

export const dynamic = "force-dynamic";

const JANELAS = [
  ["0", "Hoje"],
  ["1", "Até amanhã"],
  ["3", "Próximos 3 dias"],
  ["7", "Próximos 7 dias"],
  ["14", "Próximos 14 dias"],
  ["30", "Próximos 30 dias"],
  ["60", "Próximos 60 dias"],
  ["90", "Próximos 90 dias"],
];

function Achado({ o }) {
  const queda = o.base && o.preco < o.base ? Math.round(100 * (1 - o.preco / o.base)) : 0;
  const etiqueta = o.tipo === "queda" && queda ? `${queda}% abaixo do que estava` : "bem abaixo do normal da rota";
  const quando = o.horas_ate_saida < 1 ? "sai em menos de 1 h" : `sai em ${Math.round(o.horas_ate_saida)} h`;
  return (
    <Linha
      href={linkGoogle(o.origem, o.destino, o.data)}
      titulo={nome(o.destino)}
      etiqueta={etiqueta}
      boa
      detalhe={`${diaCurto(o.data)} · ${o.companhia} · ${quando} · ${lidoCurto(o.ultima_vista)}`}
      horario={o.chegada ? intervalo(o.saida, o.chegada) : o.saida}
      preco={reais(o.preco)}
    />
  );
}

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const origem = lerCidade(sp.origem, "SAO");
  const valor = lerValor(sp.valor);
  const dias = JANELAS.some(([d]) => d === sp.dias) ? Number(sp.dias) : 3;
  const hoje = hojeIso();
  const { data, folga } = lerData(sp, 1);
  // Com data exata, a janela vai de (data - folga) até (data + folga).
  const de = data ? somaDias(data, -folga) : undefined;
  const ate = data ? somaDias(data, folga) : undefined;
  const [{ lista, origens, lidoEm, erro, semLeituras }, m, ops] = await Promise.all([dadosHome({ origem, valor, dias, de, ate }), modelo(), oportunidades()]);
  const achados = ops.lista.filter((o) => o.origem === origem);
  const achadosOutros = ops.lista.filter((o) => o.origem !== origem).slice(0, 3);
  const limite = data ? ate : somaDias(hoje, dias);
  const refsPorDestino = new Map(await Promise.all(lista.map(async (v) => [v.destino, await referencias(origem, v.destino)])));
  const lida = origens.includes(origem);
  const quando = data ? `data=${data}&folga=${folga}` : `dias=${dias}`;
  // Nada coube: procura o que existe de verdade em volta, pra sugerir uma busca que dá resultado.
  const [semLimite, em30] = !erro && lida && lista.length === 0
    ? await Promise.all([
        dadosHome({ origem, valor: VALOR_MAX, dias, de, ate }),
        data || dias < 30 ? dadosHome({ origem, valor, dias: 30 }) : null,
      ])
    : [null, null];
  const maisBarato = semLimite?.lista.length ? semLimite.lista.reduce((a, b) => (b.preco < a.preco ? b : a)) : null;
  const valorQueServe = maisBarato && Math.ceil(maisBarato.preco / 50) * 50;
  const resumo = erro ? "Não conseguimos carregar os preços." : `${plural(lista.length, "destino", "destinos")} por até ${reais(valor)} saindo de ${nome(origem)}.`;

  return (
    <>
      <section className="mb-[1.5em] flex flex-col gap-[0.75em]">
        <h1 className="t-display">Pra onde dá pra ir?</h1>
        <p className="t-lead max-w-[52ch] text-muted-foreground">
          Diga quanto quer gastar e quando. Mostramos o voo de ida mais barato pra cada destino.
        </p>
      </section>

      <FormHome key={`${origem}|${valor}|${quando}`} origem={origem} origens={origens} valor={valor} dias={dias} janelas={JANELAS} data={data} folga={folga} minData={hoje} />
      {!data && dias > 30 && !ORIGENS_90D.includes(origem) && (
        <p className="mt-[1em] max-w-[62ch] text-[0.9em] text-muted-foreground">
          Depois de 30 dias, lemos os voos de {nome(origem)} de 3 em 3 dias e uma vez por dia. Saindo de {ORIGENS_90D.map(nome).join(", ")}, lemos todos os dias até 90.
        </p>
      )}
      <Anuncio>{resumo}</Anuncio>

      {erro ? (
        <Erro href={`/?origem=${origem}&valor=${valor}&${data ? `data=${data}&folga=${folga}` : `dias=${dias}`}`} />
      ) : semLeituras ? (
        <Vazio id="resultados" titulo="Ainda sem preços" texto="A primeira leitura ainda não terminou. Volte em alguns minutos." />
      ) : !lida ? (
        <Vazio
          id="resultados"
          titulo={`Ainda não lemos voos saindo de ${nome(origem)}`}
          texto={temApi() ? "Escolha também um destino em Melhor dia: o trecho entra na fila de leitura e o preço aparece aqui depois." : "Escolha uma das cidades que aparecem primeiro na lista, em “Com preço lido”."}
          acao={temApi() && <Acao href={`/melhor-dia?origem=${origem}`}>Escolher destino</Acao>}
        />
      ) : lista.length === 0 ? (
        <Vazio
          id="resultados"
          titulo={`Nada por até ${reais(valor)}`}
          texto={maisBarato
            ? `Saindo de ${nome(origem)}${data ? ` em ${diaLongo(data)}${folga ? `, com ${plural(folga, "dia", "dias")} de folga` : ""}` : " nesse período"}, o mais barato é ${nome(maisBarato.destino)}, por ${reais(maisBarato.preco)}.`
            : `Não temos nenhum voo lido saindo de ${nome(origem)} ${data ? `perto de ${diaLongo(data)}` : "nesse período"}.`}
          acao={
            <>
              {maisBarato && <Acao href={`/?origem=${origem}&valor=${valorQueServe}&${quando}#resultados`}>Ver por até {reais(valorQueServe)}</Acao>}
              {em30?.lista.length > 0 && <Acao href={`/?origem=${origem}&valor=${valor}&dias=30#resultados`}>Ver {plural(em30.lista.length, "destino", "destinos")} por até {reais(valor)} em 30 dias</Acao>}
            </>
          }
        />
      ) : (
        <>
          <Secao
            id="resultados"
            rotulo={`Saindo de ${nome(origem)}`}
            titulo={`${plural(lista.length, "destino", "destinos")} por até ${reais(valor)}`}
            acao={<Compartilhar titulo="Pra onde dá pra ir? Radar de Voos" />}
          />
          <AvisoPreco>Cada linha abre o Google Voos no trecho e na data{lidoEm ? `. Última leitura ${horaLeitura(lidoEm)}` : ""}.</AvisoPreco>
          <div className="divide-y rounded-lg border bg-card">
            {lista.map((v) => {
              const ref = melhorReferencia(refsPorDestino.get(v.destino) || [], { hoje: data ? de : hoje, limite, valor, precoGoogle: v.preco });
              return (
              <Fragment key={v.destino}>
              <Linha
                href={linkGoogle(v.origem, v.destino, v.data_voo)}
                titulo={nome(v.destino)}
                etiqueta={v.paradas === 0 ? "direto" : paradas(v.paradas)}
                boa={v.paradas === 0}
                sinal={(() => { const r = veredito(m, v); return r && r.tom === "bom" ? r : null; })()}
                detalhe={`${diaCurto(v.data_voo)}${data ? ` (${distancia(v.data_voo, data)})` : ""} · ${v.companhia} · ${duracao(v.duracao_min)} · ${lidoVoo(v, lidoEm)}`}
                horario={intervalo(v.h_saida, v.h_chegada)}
                preco={reais(v.preco)}
              />
              {ref && (
                <OfertaAviasales
                  href={ref.link}
                  preco={reais(ref.referencia)}
                  dia={diaCurto(ref.data_voo)}
                  companhia={ref.companhia}
                  diferenca={Math.round((100 * (v.preco - ref.referencia)) / v.preco)}
                />
              )}
              </Fragment>
              );
            })}
          </div>
          <p className="mt-[1.5em] text-[0.95em] text-muted-foreground">Dá pra mudar a data? Compare o preço dia a dia:</p>
          <div className="mt-[1em] flex flex-wrap gap-[0.5em]">
            {lista.slice(0, 3).map((v) => (
              <a key={v.destino} href={`/melhor-dia?origem=${v.origem}&destino=${v.destino}${data ? `&data=${data}&folga=${Math.max(folga, 1)}` : ""}`} className="inline-flex min-h-[44px] max-w-full items-center gap-[0.5em] rounded-full border bg-card px-[1em] py-[0.25em] text-[0.9em] font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
                <CalendarDays className="size-[1em] shrink-0" aria-hidden="true" /> {nome(origem)} → {nome(v.destino)}
              </a>
            ))}
          </div>
        </>
      )}

      {!erro && (
        <>
          <Secao rotulo="Próximas 24 horas" titulo={`Preço fora do normal saindo de ${nome(origem)}`} />
          {achados.length > 0 ? (
            <div className="divide-y rounded-lg border bg-card">
              {achados.map((o) => <Achado key={o.id} o={o} />)}
            </div>
          ) : (
            <p className="max-w-[60ch] text-muted-foreground">
              Nenhum voo muito abaixo do normal agora.
              {achadosOutros.length > 0 && " Em outras cidades: " + achadosOutros.map((o) => `${nome(o.origem)} → ${nome(o.destino)} por ${reais(o.preco)}`).join(", ") + "."}
            </p>
          )}
        </>
      )}

      {temApi() && <AvisoAfiliado />}
    </>
  );
}
