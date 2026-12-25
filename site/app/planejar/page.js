import { Chegada } from "../chegada";
import { nome } from "@/lib/dados";
import { lerCidade, lerValor } from "@/lib/entrada";
import { Anuncio } from "../anuncio";
import { dadosDia } from "@/lib/fonte";
import { modelo, curvaRota } from "@/lib/modelo";
import { reais, diaCurto, diaLongo, lidoVoo, linkGoogle, hojeIso } from "@/lib/formato";
import { FormPlanejar } from "../filtros";
import { Compra } from "../compra";
import { Compartilhar } from "../compartilhar";
import { Horas } from "../horas";
import { Vazio, Acao, Secao, Erro, AvisoPreco, plural } from "../blocos";
import { Atualizar } from "../atualizar";
import { temApi } from "@/lib/api";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "Meu orçamento", description: "Escolha o destino e quanto pode gastar. O Radar mostra os dias que cabem e quando comprar." };

export default async function Planejar({ searchParams }) {
  const sp = await searchParams;
  const origem = lerCidade(sp.origem, "SAO");
  const destino = lerCidade(sp.destino, "SSA");
  const valor = lerValor(sp.valor);
  const [{ dias, trechos, lidoEm, erro }, m] = await Promise.all([
    dadosDia({ origem, destino, soDiretos: false, dia: undefined }),
    modelo(),
  ]);
  const hoje = hojeIso();
  const futuros = dias.filter((d) => d.data_voo >= hoje);
  const cabem = futuros.filter((d) => d.preco <= valor);
  const menor = futuros.length ? futuros.reduce((a, b) => (b.preco < a.preco ? b : a)) : null;
  const melhor = cabem.length ? cabem.reduce((a, b) => (b.preco < a.preco ? b : a)) : menor;
  const rotaNome = `${nome(origem)} → ${nome(destino)}`;
  const valorQueServe = menor ? Math.ceil(menor.preco / 50) * 50 : 0;
  const curva = curvaRota(m, origem, destino);

  return (
    <>
      <section className="mb-[1.5em] flex flex-col gap-[0.75em]">
        <h1 className="t-display">Quando dá pra ir?</h1>
        <p className="t-lead max-w-[52ch] text-muted-foreground">
          Escolha o destino e quanto pode gastar. Mostramos os dias em que a passagem cabe no orçamento e quando vale comprar.
        </p>
      </section>

      <FormPlanejar key={`${origem}|${destino}|${valor}`} origem={origem} destino={destino} trechos={trechos} valor={valor} />
      {origem !== destino && temApi() && <Atualizar origem={origem} destino={destino} />}
      <Anuncio>{erro ? "Não conseguimos carregar os preços." : origem === destino ? "Origem e destino são a mesma cidade." : futuros.length ? `${plural(cabem.length, "dia cabe", "dias cabem")} em ${reais(valor)}.` : `Sem preços lidos de ${rotaNome}.`}</Anuncio>

      {erro ? (
        <Erro href={`?origem=${origem}&destino=${destino}&valor=${valor}`} />
      ) : origem === destino ? (
        <Vazio id="resultados" titulo="Origem e destino são a mesma cidade" texto="Troque um dos dois no formulário acima." />
      ) : futuros.length === 0 ? (
        <Vazio
          id="resultados"
          titulo={`Sem preços de ${rotaNome}`}
          texto={temApi() ? "Ainda não lemos esse trecho. Ao pedir, ele entra na fila e o primeiro preço costuma chegar na próxima rodada, em até 30 minutos." : "Ainda não lemos esse trecho. Veja pra onde dá pra ir saindo da mesma cidade."}
          acao={temApi() ? <Acao href={`/melhor-dia?origem=${origem}&destino=${destino}#resultados`}>Pedir esse trecho</Acao> : <Acao href={`/?origem=${origem}`}>Ver destinos saindo de {nome(origem)}</Acao>}
        />
      ) : (
        <>
          <div className="mt-[2.5em] rounded-lg border border-brand/40 bg-brand/5 p-[1.25em]">
            {cabem.length > 0 ? (
              <>
                <h2 id="resultados" tabIndex={-1} className="t-h3 outline-none">{cabem.length === 1 ? "1 dia cabe" : `${cabem.length} dias cabem`} em {reais(valor)}.</h2>
                <Chegada alvo="resultados" />
                <p className="mt-[0.5em] max-w-[62ch] text-muted-foreground">
                  O mais barato é {diaLongo(melhor.data_voo)}, por {reais(melhor.preco)}. {rotaNome}, de ida.
                </p>
              </>
            ) : (
              <>
                <h2 id="resultados" tabIndex={-1} className="t-h3 outline-none">Nenhum dia cabe em {reais(valor)} agora.</h2>
                <Chegada alvo="resultados" />
                <p className="mt-[0.5em] max-w-[62ch] text-muted-foreground">
                  O menor preço lido é {reais(menor.preco)}, em {diaLongo(menor.data_voo)} ({rotaNome}). Faltam {reais(menor.preco - valor)} pro seu orçamento.
                </p>
                <div className="mt-[1em] flex"><Acao href={`?origem=${origem}&destino=${destino}&valor=${valorQueServe}#resultados`}>Ver com até {reais(valorQueServe)}</Acao></div>
              </>
            )}
          </div>

          <Secao acao={<Compartilhar titulo={`${rotaNome}: quando dá pra ir? Radar de Voos`} />} rotulo={`${plural(futuros.length, "dia com preço", "dias com preço")}, até ${diaCurto(futuros[futuros.length - 1].data_voo)}`} titulo={cabem.length ? (cabem.length > 14 ? "Os 14 dias mais baratos que cabem" : "Dias que cabem") : "Os dias mais baratos"} />
          <AvisoPreco>Só ida, com ou sem parada. Os próximos 3 dias são lidos a cada 30 minutos; os outros, uma vez por dia.</AvisoPreco>
          <ol className="entra flex flex-col gap-[0.25em] rounded-lg border bg-card p-[0.75em]">
            {[...(cabem.length ? cabem : futuros)].sort((a, b) => a.preco - b.preco).slice(0, cabem.length ? 14 : 5)
              .sort((a, b) => a.data_voo.localeCompare(b.data_voo))
              .map((d) => {
                const top = melhor && d.data_voo === melhor.data_voo;
                return (
                  <li key={d.data_voo} className="flex flex-wrap items-center gap-[0.25em]">
                    <a
                      href={`/melhor-dia?origem=${origem}&destino=${destino}&diretos=0&dia=${d.data_voo}#voos-do-dia`}
                      className={cn("grid min-h-[44px] min-w-0 flex-1 basis-[10em] grid-cols-[1fr_auto] items-center gap-[1em] rounded-md px-[0.75em] py-[0.5em] transition-colors hover:bg-muted/70", top && "bg-muted")}
                    >
                      <span className={cn("text-[0.95em]", top && "font-medium")}>{diaCurto(d.data_voo)}</span>
                      <span className="flex items-baseline gap-[0.75em]">
                        <span className="hidden text-[0.8em] text-muted-foreground sm:inline">{lidoVoo(d, lidoEm)}</span>
                        <span className={cn("t-num font-display text-[1.2em] font-semibold tracking-[-0.03em]", top && "text-brand-texto")}>{reais(d.preco)}</span>
                      </span>
                    </a>
                    <a
                      href={linkGoogle(origem, destino, d.data_voo)}
                      target="_blank"
                      rel="noopener"
                      className="flex min-h-[44px] shrink-0 items-center gap-[0.25em] rounded-md px-[0.75em] text-[0.85em] font-medium text-brand-texto hover:bg-muted/70"
                    >
                      Google <ArrowUpRight className="size-[1em]" aria-hidden="true" /><span className="sr-only">Voos em {diaCurto(d.data_voo)}, abre em nova aba</span>
                    </a>
                  </li>
                );
              })}
          </ol>

          {melhor && <Compra curva={curva} dataVoo={melhor.data_voo} hoje={hoje} rotaNome={rotaNome} />}
          <Horas m={m} origem={origem} destino={destino} rotaNome={rotaNome} />

          <p className="mt-[3em] max-w-[62ch] text-[0.85em] leading-[1.4] text-muted-foreground">
            O que o Radar aprendeu vem de {m?.desde ? `leituras desde ${diaCurto(m.desde)}` : "poucos dias de leitura"}, então as médias ainda são fracas e ficam melhores a cada semana. Preço lido em buscador público pode mudar até você abrir o link.
          </p>
        </>
      )}
    </>
  );
}
