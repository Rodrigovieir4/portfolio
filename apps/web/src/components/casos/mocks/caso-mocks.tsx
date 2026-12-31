"use client"

import { type ReactNode, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import type { PropsMock } from "./partes"

import { type Chave, type Escolha, Montagem, SECOES } from "./montagem"

/*
 * Mocks da página de cada caso (31/12). Com `?mock` na URL aparece um
 * painel embaixo; sem o parâmetro, fica a página atual. "–" é a página de
 * hoje; "✦" é a montagem, com uma linha por seção para trocar a variante
 * (`?topo=2&midia=3…`). Sai quando ele escolher.
 */

const TROCA = "caso:mock"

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

/** Um número de 1 ao total de variantes vindo da busca; 1 se não servir. */
function numero(busca: URLSearchParams, [chave, total]: [Chave, number]) {
  const valor = Number(busca.get(chave))
  return Number.isInteger(valor) && valor >= 1 && valor <= total ? valor : 1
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

function Painel({ escolha, nova }: { escolha: Escolha; nova: boolean }) {
  return createPortal(
    <div
      role="group"
      aria-label="mock"
      className="fixed right-4 bottom-4 z-50 flex flex-col gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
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
      {nova
        ? SECOES.map(([chave, nome, variantes]) => (
            <div key={chave} className="flex items-center gap-1">
              <span className="w-20 text-muted-foreground">{nome}</span>
              {variantes.map((_, i) => (
                <Botao
                  key={i}
                  ativo={escolha[chave] === i + 1}
                  aoClicar={() => trocar(chave, String(i + 1))}
                >
                  {i + 1}
                </Botao>
              ))}
            </div>
          ))
        : null}
    </div>,
    document.body,
  )
}

export function CasoMocks({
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
  const escolha = Object.fromEntries(
    SECOES.map(([chave, , variantes]) => [
      chave,
      numero(parametros, [chave, variantes.length]),
    ]),
  ) as Escolha
  return (
    <>
      {nova ? (
        <article className="mx-auto max-w-7xl px-4 pt-24 pb-24 lg:px-8">
          <Montagem escolha={escolha} {...props} />
        </article>
      ) : (
        children
      )}
      <Painel escolha={escolha} nova={nova} />
    </>
  )
}
