"use client"

import { useLenis } from "@portfolio/ui"

import { cn } from "@/lib/utils"

import { areaDeRolagem } from "../inicio/rolagem"
import { trocarVariante, useModoMocks, useVariante } from "./variante"

const OPCOES = [null, 1, 2, 3, 4, 5] as const
const CABECALHO = 64

/**
 * Painel só para comparar os mocks de 29/12 numa página: aparece com
 * `?mocks` (ou `?anim`/`?cta`) e troca as versões sem recarregar. Some
 * quando o Rodrigo escolher.
 */
export function PainelMocks() {
  const ativo = useModoMocks()
  const lenis = useLenis()

  function rolar(alvo: "cta" | "topo") {
    const instancia = lenis()
    const destino =
      alvo === "topo"
        ? 0
        : document.querySelector<HTMLElement>('[data-md="cta"]')
    if (destino === null) return
    if (instancia) {
      instancia.scrollTo(destino, { immediate: true, offset: -CABECALHO })
      return
    }
    const area = areaDeRolagem()
    if (!area) return
    const topo = typeof destino === "number" ? destino : destino.offsetTop
    area.scrollTo({ behavior: "instant", top: topo - CABECALHO })
  }

  if (!ativo) return null
  return (
    <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2 rounded-2xl border border-border bg-background/85 px-4 py-3 font-mono text-xs shadow-2xl backdrop-blur-md sm:flex-row sm:gap-6">
      <Grupo
        nome="anim"
        aoEscolher={(valor) => {
          rolar("topo")
          trocarVariante("anim", valor)
        }}
      />
      <Grupo
        nome="cta"
        aoEscolher={(valor) => {
          trocarVariante("cta", valor)
          requestAnimationFrame(() => rolar("cta"))
        }}
      />
    </div>
  )
}

function Grupo({
  aoEscolher,
  nome,
}: {
  aoEscolher: (valor: null | number) => void
  nome: string
}) {
  const atual = useVariante(nome)
  return (
    <div role="group" aria-label={nome} className="flex items-center gap-1">
      <span className="w-10 text-muted-foreground">{nome}</span>
      {OPCOES.map((valor) => (
        <button
          key={valor ?? 0}
          type="button"
          aria-pressed={atual === valor}
          onClick={() => aoEscolher(valor)}
          className={cn(
            "size-8 rounded-full transition-colors hover:bg-muted",
            atual === valor && "bg-vinho text-foreground hover:bg-vinho",
          )}
        >
          {valor ?? "–"}
        </button>
      ))}
    </div>
  )
}
