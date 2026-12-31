"use client"

import { type ReactNode, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import type { PropsMock } from "./partes"

import { Montagem } from "./montagem"

/*
 * Mocks da página de cada projeto (30/12). Com `?mock` na URL aparece um
 * painel embaixo; sem o parâmetro, fica a página atual. A página nova é a
 * montagem com as partes que o Rodrigo escolheu (topo do 3, mídia 7,
 * história do 4, destaques 8 com os números do 1, casos 2, próximo 4); o
 * painel só troca entre ela e a atual. Sai quando ele fechar a página.
 */

const TROCA = "projeto:mock"

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

function trocar(chave: string, valor: string) {
  const url = new URL(location.href)
  url.searchParams.set(chave, valor)
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

function Botao(props: {
  ativo: boolean
  aoClicar: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={props.ativo}
      onClick={props.aoClicar}
      className={cn(
        "size-7 rounded-full transition-colors hover:bg-muted",
        props.ativo && "bg-vinho text-foreground hover:bg-vinho",
      )}
    >
      {props.children}
    </button>
  )
}

function Painel({ nova }: { nova: boolean }) {
  return createPortal(
    <div
      role="group"
      aria-label="mock"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-center gap-1">
        <span className="w-20 text-muted-foreground">página</span>
        <Botao ativo={!nova} aoClicar={() => trocar("mock", "0")}>
          –
        </Botao>
        <Botao ativo={nova} aoClicar={() => trocar("mock", "")}>
          ✦
        </Botao>
      </div>
    </div>,
    document.body,
  )
}

export function ProjetoMocks({
  children,
  ...props
}: PropsMock & { children: ReactNode }) {
  const busca = useSyncExternalStore(
    assinar,
    () => location.search,
    () => null,
  )
  if (busca === null) return children
  const parametros = new URLSearchParams(busca)
  if (!parametros.has("mock")) return children
  const nova = parametros.get("mock") !== "0"
  return (
    <>
      {nova ? (
        <article className="mx-auto max-w-7xl px-4 pt-24 pb-24 lg:px-8 lg:pt-28">
          <Montagem {...props} />
        </article>
      ) : (
        children
      )}
      <Painel nova={nova} />
    </>
  )
}
