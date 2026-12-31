"use client"

import { ArrowUpRight, CornerDownLeft } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * Cinco setas para o lado do nome do próximo projeto (31/12, ele não
 * gostou da seta desenhada). Todas crescem com o nome (em `em`), entram
 * depois que o nome assenta (`visto`) e reagem ao hover do link inteiro
 * (o `group` do próximo 4). Sem movimento, aparecem paradas.
 */

export interface PropsSeta {
  /** O bloco entrou na tela: a seta aparece depois do nome. */
  visto: boolean
}

const ENTRADA =
  "transition-[opacity,scale,translate] delay-1000 duration-700 ease-out-expo motion-reduce:transition-none"

/** 1. Círculo: a seta diagonal sai pelo canto e outra entra; o fundo enche. */
function Circulo({ visto }: PropsSeta) {
  const icone =
    "absolute size-[0.4em] transition-transform duration-500 ease-out-expo motion-reduce:transition-none"
  return (
    <span
      aria-hidden
      className={cn(
        ENTRADA,
        visto ? "scale-100 opacity-100" : "scale-50 opacity-0",
      )}
    >
      <span className="relative flex size-[0.72em] items-center justify-center overflow-hidden rounded-full border border-foreground/25 text-foreground/70 transition-colors duration-500 group-hover:border-vinho-claro group-hover:bg-vinho group-hover:text-foreground group-focus-visible:border-vinho-claro group-focus-visible:bg-vinho">
        <ArrowUpRight
          strokeWidth={1.25}
          className={cn(
            icone,
            "group-hover:translate-x-[0.5em] group-hover:-translate-y-[0.5em]",
          )}
        />
        <ArrowUpRight
          strokeWidth={1.25}
          className={cn(
            icone,
            "-translate-x-[0.5em] translate-y-[0.5em] group-hover:translate-0",
          )}
        />
      </span>
    </span>
  )
}

/** 2. Enter: a tecla que roda o `cd`; no hover ela afunda e acende. */
function Enter({ visto }: PropsSeta) {
  return (
    <span
      aria-hidden
      className={cn(
        ENTRADA,
        visto ? "translate-y-0 opacity-100" : "translate-y-[0.2em] opacity-0",
      )}
    >
      <span className="flex h-[0.62em] w-[0.92em] items-center justify-center rounded-xl border border-b-4 border-foreground/25 text-foreground/55 transition-[translate,color,border-color,border-bottom-width,box-shadow] duration-300 ease-out-expo group-hover:translate-y-[0.04em] group-hover:border-b group-hover:border-vinho-claro group-hover:text-vinho-claro group-hover:luz-vinho-fraca group-focus-visible:border-vinho-claro group-focus-visible:text-vinho-claro md:rounded-2xl">
        <CornerDownLeft strokeWidth={1.25} className="size-[0.38em]" />
      </span>
    </span>
  )
}

/** 3. Cascata: três chevrons finos, do apagado ao claro; acendem em fila. */
function Cascata({ visto }: PropsSeta) {
  const chevrons = [
    { d: "M2 2l9 10-9 10", tom: "text-foreground/15", vez: "delay-0" },
    { d: "M15 2l9 10-9 10", tom: "text-foreground/35", vez: "delay-100" },
    { d: "M28 2l9 10-9 10", tom: "text-foreground/70", vez: "delay-200" },
  ]
  return (
    <svg
      aria-hidden
      viewBox="0 0 40 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      className={cn(
        "h-[0.42em] w-auto shrink-0 transition-[opacity,translate] duration-700 ease-out-expo group-hover:translate-x-[0.1em] motion-reduce:transition-none",
        visto ? "opacity-100" : "-translate-x-[0.3em] opacity-0",
        visto && "delay-1000 group-hover:delay-0",
      )}
    >
      {chevrons.map(({ d, tom, vez }) => (
        <path
          key={d}
          d={d}
          className={cn(
            "transition-colors duration-300 group-hover:text-vinho-claro group-focus-visible:text-vinho-claro",
            tom,
            vez,
          )}
        />
      ))}
    </svg>
  )
}

/** 4. Cheia: seta maciça, no peso do nome; aponta ↗ e no hover deita →. */
function Cheia({ visto }: PropsSeta) {
  return (
    <span
      aria-hidden
      className={cn(
        ENTRADA,
        visto ? "scale-100 opacity-100" : "scale-50 opacity-0",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="block size-[0.56em] -rotate-45 text-foreground/40 transition-[rotate,color,filter] duration-500 ease-spring group-hover:rotate-0 group-hover:text-vinho-claro group-hover:drop-shadow-md group-hover:drop-shadow-vinho-claro/50 group-focus-visible:rotate-0 group-focus-visible:text-vinho-claro motion-reduce:transition-none"
      >
        <path d="M3 10.4h12.6l-4.5-4.5 2.3-2.3L21.8 12l-8.4 8.4-2.3-2.3 4.5-4.5H3z" />
      </svg>
    </span>
  )
}

/** 5. Laser: o fio corre do nome até a borda; no hover ele acende inteiro. */
function Laser({ visto }: PropsSeta) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex min-w-16 flex-1 origin-left items-center transition-[scale] delay-1000 duration-1000 ease-out-expo motion-reduce:transition-none",
        visto ? "scale-x-100" : "scale-x-0",
      )}
    >
      <span className="h-px flex-1 bg-border" />
      <span className="absolute inset-x-0 h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100" />
      <svg
        viewBox="0 0 12 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        className="-ml-px h-[0.3em] w-auto shrink-0 text-border transition-colors delay-0 duration-300 group-hover:text-vinho-claro group-hover:delay-500 group-focus-visible:text-vinho-claro"
      >
        <path d="M2 2l9 10-9 10" />
      </svg>
    </span>
  )
}

/** As setas, na ordem do painel (`?seta=1` a `5`). */
export const SETAS = [Circulo, Enter, Cascata, Cheia, Laser]
