import { useSyncExternalStore } from "react"

/** A variante pedida na URL (`?nome=1` a `?nome=5`), ou null. */
export function lerVariante(nome: string): null | number {
  const valor = Number(new URLSearchParams(location.search).get(nome))
  return Number.isInteger(valor) && valor >= 1 && valor <= 5 ? valor : null
}

const semAssinatura = () => () => {}

/**
 * A variante no React. No servidor e na hidratação não há nenhuma: a página
 * sai igual para todo mundo e só troca depois, no navegador.
 */
export function useVariante(nome: string) {
  return useSyncExternalStore(
    semAssinatura,
    () => lerVariante(nome),
    () => null,
  )
}
