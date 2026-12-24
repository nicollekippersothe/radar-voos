# Auditoria: Radar de Voos · Pra onde, Orçamento, Melhor dia e Vai baixar?

**Veredito:** APROVADO (antes: REPROVADO)
**Acessibilidade:** 100% · cobertura 100% (antes: 76,2% · cobertura 80,8%)
**Leis de UX:** 99% · cobertura 100% (antes: 77,9% · cobertura 90,5%)
**Data:** 24/12/2026 · **Versão auditada:** antes, commit `3f2c889`; depois, o commit que traz este relatório

As notas saem de `nota.py` da skill, com `avaliacao-antes.json` e `avaliacao-depois.json`. Quem corrigiu e quem avaliou foi a mesma pessoa (o assistente), então uma segunda leitura vale mais que a nota cheia.

## Escopo
- Tarefa principal: achar um voo barato e saber se vale comprar (suposta)
- Público: quem viaja de última hora saindo do Brasil (suposto, a partir dos textos do site)
- Larguras e estados observados: 320, 360, 768 e 1440 px; lista aberta, sem correspondência, calendário aberto, erro, vazio, envio, resultado e fonte fora do ar; tema claro e escuro
- Tipo de tela: formulario e listagem
- Leis avaliadas: agrupamento em blocos, atenção seletiva, carga cognitiva, conexão uniforme, Doherty, Fitts, Hick, memória de trabalho, modelo mental, Postel, proximidade, região comum, semelhança, sobrecarga de escolha, Tesler e von Restorff
- Leis extras: pico-fim (busca vazia e falha da fonte são os pontos de atrito conhecidos); Jakob (o menu se repete nas quatro telas e mudou de rótulo)
- Ambiente: build de produção local, com os dados do repositório. A versão publicada usa a API, com oferta do Aviasales e "Pedir esse trecho". Essas partes não foram vistas em tela.

## Bloqueios
Nenhum bloqueio nos critérios verificados. Na versão anterior havia um:

### [VIES-02] Desconto medido contra uma referência que não era comparável (corrigido)
- **Tipo:** honestidade
- **Evidência:** `site/lib/modelo.js` comparava qualquer voo com o preço típico das últimas 48 h antes da decolagem. Um São Paulo → Florianópolis a 13 dias, por R$ 175, aparecia como "89% abaixo do comum", contra R$ 1.525 de última hora.
- **Correção:** voo em até 2 dias segue com essa referência. Mais longe, a conta usa a média do trecho na mesma antecedência e mostra o valor na tela. Sem histórico do trecho, não aparece desconto.
- **Como confirmar:** abrir Melhor dia num voo a mais de 2 dias e conferir o texto do cartão com a tabela "Quando comprar".

## Falhas, da mais grave para a mais leve

### [SEM-01] O mesmo vermelho tem três funções
- **Tipo:** princípio com pesquisa
- **Gravidade:** leve. Afeta quem lê rápido, porque preço em destaque, link do Google e erro têm a mesma cor.
- **Evidência:** `imagens/depois-enviado-360.png` e `imagens/depois-erro-360.png`
- **Correção:** dar outra cor ao preço em destaque ou ao erro. É decisão de marca, por isso ficou aberta.
- **Como confirmar:** repetir as duas capturas.

## Corrigidas nesta rodada
| ID | Gravidade | O que era | O que ficou |
|---|---|---|---|
| HICK-02 | grave | 46 cidades numa lista sem digitação e com a ordem quebrada (`imagens/antes-seletor-360.png`) | Dá pra digitar cidade, estado, sigla, apelido ou aeroporto (`imagens/depois-estado-360.png`) |
| POS-03 | grave | `valor=abc` virava "R$ NaN" | Erro em português junto do campo (`imagens/depois-erro-360.png`) |
| ACES-02 | grave | Contraste de 2,63 a 4,35 em selos e linhas | axe sem violação, claro e escuro |
| POS-04 | moderada | R$ 333 recusado, com aviso em inglês no teste | Qualquer valor de R$ 50 a R$ 20.000, com ou sem ponto |
| PROX-03 | moderada | Rótulo visível sem ligação com o campo | `label` e `fieldset` |
| CARGA-03 | moderada | Trocar de aba apagava a busca | Cidades e valor seguem nos links |
| ATE-01 | moderada | O resultado ficava fora da vista depois da busca | A tela e o foco vão até ele (`imagens/depois-enviado-360.png`) |
| MEM-03 | moderada | O destino em Vai baixar? não acompanhava a origem | Campos repetem a busca feita |
| FITTS-01 | moderada | Itens da lista com 26 px | 44 px |
| MOD-02 | moderada | "Comprar" abria uma busca do Google | O link diz "Google" |
| PICO-02 | moderada | Tela vazia citava botão e alerta que não existem | Sugere uma busca que tem resultado |
| ACES-03 | moderada | Borda dos campos em 1,87:1 | 3,75:1 no claro, 3,62:1 no escuro |
| ACES-05 | moderada | Rolagem lateral em 320 px (`imagens/antes-melhor-dia-320.png`) | Sem rolagem (`imagens/depois-melhor-dia-320.png`) |
| ACES-15 | moderada | Três telas com o mesmo título | Título por tela e trecho |
| FITTS-04 | leve | "Tabelas completas" com 20 px | 44 px |
| SEM-04 | leve | "Dias" no celular, "Melhor dia" no computador | Um nome só |
| REG-02 | leve | Compartilhar (hoje "Salvar link") e aviso longe da lista | Junto dela |

## Reavaliação depois de juntar os pull requests 4 e 5
Entraram o calendário em português (`imagens/depois-calendario-360.png`), a folga em botões, "Salvar link", a faixa de versão beta e a busca por valor consistente. Capturas, axe, 320 px, letra em 200% e teclado foram repetidos, inclusive com o calendário aberto. A nota não mudou. O botão "Voltar" ficou de fora: repete o do navegador.

## Sugestões de preferência (fora da nota)
- FITTS-03: Sobre e Termos, no rodapé, têm 44 px de altura e 34 e 43 px de largura.

## Não verificado
| ID | Por quê | O que falta |
|---|---|---|
| JAK-01 | Pede comparação com 3 produtos que o público usa | Escolher os produtos e comparar |
| JAK-02 | Sem dado de quem já usa o site | Ouvir usuários depois da mudança |
| MOD-03 | Não há teste com usuários no repositório | Testar os nomes das abas |

DOH-04 e ACES-12 passaram por código e axe. Falta ouvir com um leitor de tela de verdade.

## O que está funcionando
- Um só botão domina a primeira dobra (`imagens/depois-melhor-dia-360-desfocada.png`).
- Cada preço traz o horário da leitura na mesma linha.
- Sem fonte de dados, três das telas dizem que o preço não carregou e oferecem tentar de novo.

---
Esta nota resume os critérios desta skill. Não é certificação de acessibilidade nem substitui teste com usuários.
