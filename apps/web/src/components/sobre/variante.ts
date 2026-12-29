import { useSyncExternalStore } from "react"

const PARAMETROS = ["mocks", "cta"]
const TROCA = "mocks:troca"

/** A variante pedida na URL (`?nome=1` a `?nome=9`), ou null. */
export function lerVariante(nome: string): null | number {
  const valor = Number(new URLSearchParams(location.search).get(nome))
  return Number.isInteger(valor) && valor >= 1 && valor <= 9 ? valor : null
}

/** A página foi aberta para comparar os mocks (`?mocks` ou `?cta`). */
function emModoMocks() {
  const busca = new URLSearchParams(location.search)
  return PARAMETROS.some((nome) => busca.has(nome))
}

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** Troca a variante na URL sem navegar; `null` tira o parâmetro. */
export function trocarVariante(nome: string, valor: null | number) {
  const url = new URL(location.href)
  if (valor) url.searchParams.set(nome, String(valor))
  else url.searchParams.delete(nome)
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

/**
 * A variante no React. No servidor e na hidratação não há nenhuma: a página
 * sai igual para todo mundo e só troca depois, no navegador.
 */
export function useVariante(nome: string) {
  return useSyncExternalStore(
    assinar,
    () => lerVariante(nome),
    () => null,
  )
}

export function useModoMocks() {
  return useSyncExternalStore(assinar, emModoMocks, () => false)
}
