"use client"

import { useLenis } from "@portfolio/ui"

import { cn } from "@/lib/utils"

import { areaDeRolagem } from "../inicio/rolagem"
import { CTAS } from "./cta-variantes"
import { trocarVariante, useModoMocks, useVariante } from "./variante"

const OPCOES = [null, ...CTAS.map((_, i) => i + 1)]
const CABECALHO = 64

/**
 * Painel só para comparar os mocks do CTA numa página: aparece com `?mocks`
 * (ou `?cta`) e troca as versões sem recarregar, levando a rolagem até
 * elas. "–" é o contato da home. Some quando o Rodrigo escolher.
 */
export function PainelMocks() {
  const ativo = useModoMocks()
  const atual = useVariante("cta")
  const lenis = useLenis()

  function escolher(valor: null | number) {
    trocarVariante("cta", valor)
    requestAnimationFrame(() => {
      const cta = document.querySelector<HTMLElement>('[data-md="cta"]')
      if (!cta) return
      const instancia = lenis()
      if (instancia) {
        instancia.scrollTo(cta, { immediate: true, offset: -CABECALHO })
        return
      }
      areaDeRolagem()?.scrollTo({
        behavior: "instant",
        top: cta.offsetTop - CABECALHO,
      })
    })
  }

  if (!ativo) return null
  return (
    <div
      role="group"
      aria-label="cta"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-4 py-3 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="w-10 text-muted-foreground">cta</span>
      {OPCOES.map((valor) => (
        <button
          key={valor ?? 0}
          type="button"
          aria-pressed={atual === valor}
          onClick={() => escolher(valor)}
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
