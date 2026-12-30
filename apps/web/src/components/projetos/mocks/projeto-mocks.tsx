"use client"

import { type ReactNode, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import type { PropsMock } from "./partes"

import { MockCinema } from "./mock-cinema"
import { MockCinema2 } from "./mock-cinema-2"
import { MockCinema3 } from "./mock-cinema-3"
import { MockCinema4 } from "./mock-cinema-4"
import { MockCinema5 } from "./mock-cinema-5"
import { MockCinema6 } from "./mock-cinema-6"

/*
 * Mocks da página de cada projeto (30/12). Com `?mock` na URL aparece um
 * painel embaixo para trocar; sem o parâmetro, fica a página atual. O 1 é o
 * cinema, que o Rodrigo escolheu; do 2 ao 6, variações dele, cada uma
 * trocando partes (topo, mídia, stack, história, destaques, números, casos,
 * próximo) para ele escolher ou misturar. Sai quando ele fechar a página.
 */

const TROCA = "projeto:mock"
const NOMES = [
  "atual",
  "cinema",
  "gigante",
  "ficha",
  "leitura",
  "moldura",
  "silêncio",
]
const MOCKS = [
  MockCinema,
  MockCinema2,
  MockCinema3,
  MockCinema4,
  MockCinema5,
  MockCinema6,
]

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** `null` sem `?mock`; 0 (a atual) a 6 com ele. */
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
  document
    .querySelector('[data-rolagem] [data-slot="scroll-area-viewport"]')
    ?.scrollTo({ top: 0 })
}

function Painel({ atual }: { atual: number }) {
  return createPortal(
    <div
      role="group"
      aria-label="mock"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="mr-1 text-muted-foreground">mock</span>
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
    </div>,
    document.body,
  )
}

export function ProjetoMocks({
  children,
  ...props
}: PropsMock & { children: ReactNode }) {
  const atual = useSyncExternalStore(assinar, lerMock, () => null)
  if (atual === null) return children
  const Mock = MOCKS[atual - 1]
  return (
    <>
      {Mock ? (
        <article className="mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40">
          <Mock key={atual} {...props} />
        </article>
      ) : (
        children
      )}
      <Painel atual={atual} />
    </>
  )
}
