"use client"

import { type ReactNode, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import { MockDestaque } from "./mock-destaque"
import { MockMosaico } from "./mock-mosaico"
import { MockPaisagem } from "./mock-paisagem"
import { MockProjetos } from "./mock-projetos"
import { MockRevelar } from "./mock-revelar"
import { type PropsMock } from "./partes"

/*
 * Os 5 mocks da página de casos (30/12), feitos em cima da de hoje. Com
 * `?mock` na URL aparece um painel embaixo para trocar sem recarregar; sem
 * o parâmetro, fica a página de sempre. Sai quando o Rodrigo escolher.
 */

const TROCA = "casos:mock"
const MOCKS = [
  MockRevelar,
  MockPaisagem,
  MockDestaque,
  MockProjetos,
  MockMosaico,
] as const
const NOMES = [
  "atual",
  "revelar",
  "paisagem",
  "destaque",
  "por projeto",
  "mosaico",
]

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** `null` sem `?mock`; 0 com `?mock` vazio; 1 a 5 com o mock. */
function lerMock() {
  const busca = new URLSearchParams(location.search)
  if (!busca.has("mock")) return null
  const valor = Number(busca.get("mock"))
  return Number.isInteger(valor) && valor >= 1 && valor <= MOCKS.length
    ? valor
    : 0
}

function trocar(valor: number) {
  const url = new URL(location.href)
  url.searchParams.set("mock", valor ? String(valor) : "")
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

function Painel({ atual }: { atual: number }) {
  return (
    <div
      role="group"
      aria-label="mock"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="mr-1 text-muted-foreground">casos</span>
      {NOMES.map((nome, i) => (
        <button
          key={nome}
          type="button"
          title={nome}
          aria-pressed={atual === i}
          onClick={() => trocar(i)}
          className={cn(
            "size-8 rounded-full transition-colors hover:bg-muted",
            atual === i && "bg-vinho text-foreground hover:bg-vinho",
          )}
        >
          {i || "–"}
        </button>
      ))}
    </div>
  )
}

export function CasosMocks({
  children,
  ...props
}: PropsMock & { children: ReactNode }) {
  // No servidor e na hidratação sai a página de sempre; o mock troca depois.
  const mock = useSyncExternalStore(assinar, lerMock, () => null)
  const Mock = mock ? MOCKS[mock - 1] : undefined
  return (
    <>
      {Mock ? (
        <section className="mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40">
          <Mock key={mock} {...props} />
        </section>
      ) : (
        children
      )}
      {mock !== null && <Painel atual={mock} />}
    </>
  )
}
