// Cidades que o radar conhece. Sem dependência de servidor: o campo de busca no navegador usa o mesmo cadastro.
// código: [nome, UF, outros nomes que a pessoa pode digitar]
const CADASTRO = {
  SAO: ["São Paulo", "SP", "GRU CGH VCP Guarulhos Congonhas Viracopos Campinas"],
  FLN: ["Florianópolis", "SC", "Floripa"], RIO: ["Rio de Janeiro", "RJ", "GIG SDU Galeão Santos Dumont"],
  POA: ["Porto Alegre", "RS"], CWB: ["Curitiba", "PR"], BHZ: ["Belo Horizonte", "MG", "CNF PLU Confins Pampulha BH"],
  BSB: ["Brasília", "DF"], SSA: ["Salvador", "BA"], REC: ["Recife", "PE"], FOR: ["Fortaleza", "CE"],
  CGB: ["Cuiabá", "MT"], GYN: ["Goiânia", "GO"], RBR: ["Rio Branco", "AC"], MCZ: ["Maceió", "AL"],
  MCP: ["Macapá", "AP"], MAO: ["Manaus", "AM"], VIX: ["Vitória", "ES"], SLZ: ["São Luís", "MA"],
  CGR: ["Campo Grande", "MS"], BEL: ["Belém", "PA"], JPA: ["João Pessoa", "PB"], THE: ["Teresina", "PI"],
  NAT: ["Natal", "RN"], PVH: ["Porto Velho", "RO"], BVB: ["Boa Vista", "RR"], AJU: ["Aracaju", "SE"],
  PMW: ["Palmas", "TO"], IGU: ["Foz do Iguaçu", "PR"], BPS: ["Porto Seguro", "BA"], IOS: ["Ilhéus", "BA"],
  JDO: ["Juazeiro do Norte", "CE"], PNZ: ["Petrolina", "PE"], LDB: ["Londrina", "PR"], MGF: ["Maringá", "PR"],
  UDI: ["Uberlândia", "MG"], RAO: ["Ribeirão Preto", "SP"], JOI: ["Joinville", "SC"], NVT: ["Navegantes", "SC"],
  IMP: ["Imperatriz", "MA"], MAB: ["Marabá", "PA"], STM: ["Santarém", "PA"], CXJ: ["Caxias do Sul", "RS"],
  VDC: ["Vitória da Conquista", "BA"], MOC: ["Montes Claros", "MG"], XAP: ["Chapecó", "SC"], CKS: ["Carajás", "PA", "Parauapebas"],
};

const ESTADOS = {
  AC: "Acre", AL: "Alagoas", AP: "Amapá", AM: "Amazonas", BA: "Bahia", CE: "Ceará", DF: "Distrito Federal",
  ES: "Espírito Santo", GO: "Goiás", MA: "Maranhão", MT: "Mato Grosso", MS: "Mato Grosso do Sul", MG: "Minas Gerais",
  PA: "Pará", PB: "Paraíba", PR: "Paraná", PE: "Pernambuco", PI: "Piauí", RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte", RS: "Rio Grande do Sul", RO: "Rondônia", RR: "Roraima", SC: "Santa Catarina",
  SP: "São Paulo", SE: "Sergipe", TO: "Tocantins",
};

export const CIDADES = Object.fromEntries(Object.entries(CADASTRO).map(([c, [n]]) => [c, n]));

export function nome(codigo) {
  return CIDADES[codigo] || codigo;
}

/** Tira acento, pontuação e maiúscula: "Florianópolis, SC" vira "florianopolis sc". */
export function normalizar(s) {
  return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/** Todas as cidades em ordem alfabética, prontas pra busca. */
export const LISTA = Object.entries(CADASTRO)
  .map(([codigo, [n, uf, extra = ""]]) => ({
    codigo, nome: n, uf, estado: ESTADOS[uf],
    chave: normalizar(n), palavras: normalizar(`${n} ${uf} ${codigo} ${ESTADOS[uf]} ${extra}`).split(" "),
  }))
  .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

export const porCodigo = Object.fromEntries(LISTA.map((c) => [c.codigo, c]));

/** Busca por cidade, estado, UF ou aeroporto. Quem começa com o texto digitado vem antes. */
export function buscar(texto, lista = LISTA) {
  const q = normalizar(texto);
  if (!q) return lista;
  const termos = q.split(" ");
  const peso = (c) => (c.chave.startsWith(q) ? 0 : normalizar(c.uf) === q || normalizar(c.estado).startsWith(q) ? 1 : 2);
  return lista.filter((c) => termos.every((t) => c.palavras.some((p) => p.startsWith(t)))).sort((a, b) => peso(a) - peso(b));
}
