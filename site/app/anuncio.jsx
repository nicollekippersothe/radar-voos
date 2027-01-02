"use client";

/** Resumo do resultado pra leitor de tela. Fica montado entre buscas, então a troca de texto é anunciada. */
export function Anuncio({ children }) {
  return <p role="status" className="sr-only">{children}</p>;
}
