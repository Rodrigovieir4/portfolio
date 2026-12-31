"use client"

import { useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import type { PropsMock } from "../partes"

/** Peças das variantes do próximo caso. */

export const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

export const doisDigitos = (n: number) => String(n).padStart(2, "0")

const PARADO = "(prefers-reduced-motion: reduce)"
const nadaMuda = () => () => {}

/** Sem movimento ou em máquina fraca: sem efeito que segue o mouse. */
export function useCalmo() {
  return useSyncExternalStore(
    nadaMuda,
    () => maquinaLeve() || matchMedia(PARADO).matches,
    () => true,
  )
}

/**
 * A seta maciça da página de projeto: aponta ↗ e, no hover (ou foco) do
 * `group`, deita para → e acende.
 */
export function SetaMacica({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn(
        "block size-[0.56em] -rotate-45 text-foreground/40 transition-[rotate,color,filter] duration-500 ease-spring group-hover:rotate-0 group-hover:text-vinho-claro group-hover:drop-shadow-md group-hover:drop-shadow-vinho-claro/50 group-focus-visible:rotate-0 group-focus-visible:text-vinho-claro motion-reduce:transition-none",
        className,
      )}
    >
      <path d="M3 10.4h12.6l-4.5-4.5 2.3-2.3L21.8 12l-8.4 8.4-2.3-2.3 4.5-4.5H3z" />
    </svg>
  )
}

/**
 * A linha fina do fim: "❯ Todos os casos" à esquerda e a posição do caso
 * na lista (05/23) à direita.
 */
export function Rodape({ caso, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <div className="flex items-center justify-between gap-6 font-mono text-xs text-muted-foreground">
      <Link
        href="/casos"
        className="group flex items-center gap-2 py-2 transition-colors hover:text-foreground"
      >
        <span
          aria-hidden
          className="text-vinho-claro transition-transform duration-300 ease-out-expo group-hover:-translate-x-0.5"
        >
          ❯
        </span>
        {rotulos.voltar}
      </Link>
      <span aria-hidden className="tabular-nums">
        <span className="text-foreground">{doisDigitos(caso.indice)}</span>/
        {doisDigitos(caso.total)}
      </span>
    </div>
  )
}
