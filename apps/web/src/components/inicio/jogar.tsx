"use client"

import { useRef } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { decodificar } from "./embaralhar"

/*
 * As quatro hastes da mira e para onde cada uma anda no hover: fecham no
 * centro, como a mira do CS quando o jogador para de andar. Só 1 px cada,
 * para o ponto do meio continuar à vista.
 */
const HASTES = [
  [
    "M8 1.5v3.5",
    "group-hover/jogar:translate-y-px group-focus-visible/jogar:translate-y-px",
  ],
  [
    "M8 11v3.5",
    "group-hover/jogar:-translate-y-px group-focus-visible/jogar:-translate-y-px",
  ],
  [
    "M1.5 8H5",
    "group-hover/jogar:translate-x-px group-focus-visible/jogar:translate-x-px",
  ],
  [
    "M11 8h3.5",
    "group-hover/jogar:-translate-x-px group-focus-visible/jogar:-translate-x-px",
  ],
] as const

/** Mira de quatro hastes, desenhada aqui para seguir o traço do site. */
export function Mira({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={1.5}
      className={cn(
        "shrink-0 transition duration-500 ease-out-expo group-hover/jogar:rotate-90 group-hover/jogar:text-vinho-claro group-focus-visible/jogar:rotate-90 group-focus-visible/jogar:text-vinho-claro",
        className,
      )}
    >
      {HASTES.map(([d, fecha]) => (
        <path
          key={d}
          d={d}
          className={cn("transition-transform duration-500 ease-spring", fecha)}
        />
      ))}
      <circle
        cx="8"
        cy="8"
        r="1"
        fill="currentColor"
        stroke="none"
        className="opacity-0 transition-opacity duration-300 group-hover/jogar:opacity-100 group-focus-visible/jogar:opacity-100"
      />
    </svg>
  )
}

/**
 * "Jogar" no cabeçalho, no lugar de Ideias (pedido do Rodrigo, 29/12):
 * pílula de vidro saltada de leve (`jogar-vidro`, escolhida em 30/12 entre
 * 5 mocks), com um laser que dá a volta na borda. No hover, sobe um pouco,
 * o vinho acende embaixo, a mira fecha e gira e o rótulo se decodifica como
 * num terminal. No clique, afunda até ficar rente e volta com mola.
 */
export function Jogar({ rotulo }: { rotulo: string }) {
  const texto = useRef<HTMLSpanElement>(null)
  const efeito = useRef<null | ReturnType<typeof decodificar>>(null)

  function embaralhar() {
    const alvo = texto.current
    if (!alvo || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    efeito.current?.kill()
    efeito.current = decodificar({
      atraso: 0,
      escrever: (parcial) => {
        alvo.textContent = parcial
      },
      final: rotulo,
    })
  }

  return (
    <Link
      href="/jogo"
      onFocus={embaralhar}
      onPointerEnter={embaralhar}
      className="group/jogar relative flex jogar-vidro items-center gap-2 rounded-full px-3.5 py-1.5 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-vinho-claro"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-full"
      />
      <Mira className="size-3.5" />
      {/* O rótulo invisível segura a largura enquanto as letras trocam. */}
      <span aria-hidden className="relative">
        <span className="invisible">{rotulo}</span>
        <span key={rotulo} ref={texto} className="absolute inset-0">
          {rotulo}
        </span>
      </span>
      <span className="sr-only">{rotulo}</span>
    </Link>
  )
}
