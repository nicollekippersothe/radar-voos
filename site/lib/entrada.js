// Lê o que a pessoa digitou (ou o que veio no endereço) aceitando as variações comuns.
import { CIDADES } from "./cidades";

export const VALOR_MIN = 50;
export const VALOR_MAX = 20000;

/** "R$ 1.200,50", "1200" e "1 200" viram 1200. Devolve null se não for um número. */
export function numero(texto) {
  const s = String(texto ?? "").replace(/r\$|\s/gi, "").replace(/\.(?=\d{3}(\D|$))/g, "");
  if (!/^\d+([.,]\d{1,2})?$/.test(s)) return null;
  return Math.floor(Number(s.replace(",", ".")));
}

export function erroDoValor(texto) {
  const n = numero(texto);
  if (n === null) return "Digite um valor em reais, como 500 ou 1.200.";
  if (n < VALOR_MIN) return `O valor mínimo é R$ ${VALOR_MIN}.`;
  if (n > VALOR_MAX) return `O valor máximo é R$ ${VALOR_MAX.toLocaleString("pt-BR")}.`;
  return "";
}

/** Valor do endereço, ou o padrão se for inválido. */
export function lerValor(v, padrao = 500) {
  return v && !erroDoValor(v) ? numero(v) : padrao;
}

/** Código de cidade do endereço, ou o padrão se o radar não conhece. */
export function lerCidade(v, padrao) {
  const c = String(v || "").toUpperCase();
  return Object.hasOwn(CIDADES, c) ? c : padrao;
}
