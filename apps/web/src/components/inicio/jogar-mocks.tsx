"use client"

import { useSyncExternalStore } from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

/*
 * Os 5 mocks do "Jogar" do cabeçalho (30/12). Pedido do Rodrigo: não gostou
 * do botão de controle; os efeitos de antes (laser na borda, mira que fecha
 * e gira, rótulo que se decodifica, vinho no hover, afundar no clique)
 * estavam bons, "só falta ajeitados do melhor jeito". Com `?jogar` na URL
 * aparece um painel embaixo para trocar; sem o parâmetro, fica o atual.
 * Sai quando ele escolher.
 */

const TROCA = "jogar:mock"
export const NOMES = ["atual", "pílula", "vidro", "arcade", "botão", "enche"]

export interface Estilo {
  /** Botão redondo só em volta da mira, com o rótulo solto do lado. */
  botao?: string
  /** Vinho que sobe de baixo e enche a pílula no hover. */
  enche?: boolean
  link: string
}

const PILULA = "rounded-full px-3.5 py-1.5"

export const ESTILOS: Estilo[] = [
  { link: cn(PILULA, "botao-controle") },
  // 1. A pílula de 29/12, com o vinho e um brilho no hover e o clique
  // afundando 1 px (o encolher de antes deformava o laser).
  {
    link: cn(
      PILULA,
      "transition duration-300 ease-out-expo hover:bg-vinho/20 hover:luz-vinho-fraca focus-visible:bg-vinho/20 active:translate-y-px active:bg-vinho/35 active:duration-75",
    ),
  },
  // 2. Saltada de leve, de vidro, como o cabeçalho; o vinho acende embaixo.
  { link: cn(PILULA, "jogar-vidro") },
  // 3. Botão de fliperama em vinho escuro, com a lateral fina.
  { link: cn(PILULA, "jogar-arcade") },
  // 4. O botão redondo de controle só na mira; o rótulo fica como link.
  {
    botao: "size-7 rounded-full jogar-arcade",
    link: "py-1 text-muted-foreground transition-colors hover:text-foreground",
  },
  // 5. Contorno de laser; no hover o vinho enche a pílula de baixo para cima.
  { enche: true, link: cn(PILULA, "overflow-hidden active:translate-y-px") },
]

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** `null` sem `?jogar`; 0 (o atual) a 5 com ele. */
function lerMock() {
  const busca = new URLSearchParams(location.search)
  if (!busca.has("jogar")) return null
  const valor = Number(busca.get("jogar"))
  return Number.isInteger(valor) && valor >= 1 && valor < ESTILOS.length
    ? valor
    : 0
}

export function useMockJogar() {
  return useSyncExternalStore(assinar, lerMock, () => null)
}

function trocar(valor: number) {
  const url = new URL(location.href)
  url.searchParams.set("jogar", valor ? String(valor) : "")
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

/** O painel vai para o body: o desfoque do cabeçalho prenderia o `fixed`. */
export function PainelJogar({ atual }: { atual: number }) {
  return createPortal(
    <div
      role="group"
      aria-label="mock"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="mr-1 text-muted-foreground">jogar</span>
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
