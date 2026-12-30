"use client"

import { type ReactNode, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import type { PropsMock } from "./partes"

import { type Escolha, Montagem, OPCOES } from "./montagem"

/*
 * Mocks da página de cada projeto (30/12). Com `?mock` na URL aparece um
 * painel embaixo; sem o parâmetro, fica a página atual. A página nova é a
 * montagem com as partes que o Rodrigo escolheu (topo do 3, história do 4,
 * números do 1, mídia do 1); destaques, casos e o próximo projeto trocam
 * cada um na sua linha do painel. Sai quando ele fechar a página.
 */

const TROCA = "projeto:mock"
const SECOES = [
  ["destaques", "destaques"],
  ["casos", "casos"],
  ["proximo", "próximo"],
] as const

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** Um número de 1 a `maximo` vindo da busca; 1 se faltar ou não servir. */
function numero(busca: URLSearchParams, chave: keyof Escolha) {
  const valor = Number(busca.get(chave))
  return Number.isInteger(valor) && valor >= 1 && valor <= OPCOES[chave]
    ? valor
    : 1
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

function Painel({ escolha, nova }: { escolha: Escolha; nova: boolean }) {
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
      {nova
        ? SECOES.map(([chave, nome]) => (
            <div key={chave} className="flex items-center gap-1">
              <span className="w-20 text-muted-foreground">{nome}</span>
              {Array.from({ length: OPCOES[chave] }, (_, i) => (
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
  const escolha: Escolha = {
    casos: numero(parametros, "casos"),
    destaques: numero(parametros, "destaques"),
    proximo: numero(parametros, "proximo"),
  }
  return (
    <>
      {nova ? (
        <article className="mx-auto max-w-7xl px-4 pt-24 pb-24 lg:px-8 lg:pt-28">
          <Montagem escolha={escolha} {...props} />
        </article>
      ) : (
        children
      )}
      <Painel escolha={escolha} nova={nova} />
    </>
  )
}
