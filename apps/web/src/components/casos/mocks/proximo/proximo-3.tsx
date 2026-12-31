"use client"

import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import type { PropsMock } from "../partes"

import { doisDigitos, linkCaso } from "./comum"

/*
 * Próximo, variante 3: "lado a lado". Uma faixa fina entre dois fios:
 * caso anterior à esquerda, próximo à direita e, no meio, a posição na
 * lista, que leva a todos os casos. Cada lado traz a seta, o título e o
 * projeto com a data. No hover, a seta anda para fora, o título acende e o
 * laser corre pelo fio de cima, do meio para a ponta. No primeiro e no
 * último caso, o lado que falta vira "Todos os casos" (sem vão). No
 * celular, o meio desce para uma linha própria.
 */

interface Lado {
  href: "/casos" | ReturnType<typeof linkCaso>
  meta?: string
  rotulo: string
  titulo: string
}

const SETA = "size-4 shrink-0 transition-transform duration-500 ease-out-expo"

function Ponta({ direita, lado }: { direita?: boolean; lado: Lado }) {
  const Seta = direita ? ArrowRight : ArrowLeft
  return (
    <Link
      href={lado.href}
      className={cn(
        "group relative flex min-w-0 flex-col gap-2 py-6 md:py-8",
        direita
          ? "items-end border-l border-border pl-4 text-right md:pl-10"
          : "pr-4 md:pr-10",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 -top-px h-px scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100",
          direita ? "origin-left" : "origin-right",
        )}
      />
      <span
        className={cn(
          "flex items-center gap-2 font-mono text-xs tracking-widest text-muted-foreground uppercase",
          direita && "flex-row-reverse",
        )}
      >
        <Seta
          aria-hidden
          strokeWidth={1.5}
          className={cn(
            SETA,
            direita
              ? "group-hover:translate-x-1 group-focus-visible:translate-x-1"
              : "group-hover:-translate-x-1 group-focus-visible:-translate-x-1",
          )}
        />
        {lado.rotulo}
      </span>
      <span className="line-clamp-2 text-base font-medium tracking-tight text-balance transition-colors duration-300 group-hover:text-vinho-claro group-focus-visible:text-vinho-claro md:text-2xl">
        {lado.titulo}
      </span>
      {lado.meta ? (
        <span className="hidden font-mono text-xs text-muted-foreground md:block">
          {lado.meta}
        </span>
      ) : null}
    </Link>
  )
}

/** O meio: a posição na lista, que leva a todos os casos. */
function Meio({ caso, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <Link
      href="/casos"
      className="group order-last col-span-2 flex items-center justify-center gap-3 border-t border-border py-4 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground md:order-none md:col-span-1 md:border-t-0 md:border-l md:px-10"
    >
      <LayoutGrid
        aria-hidden
        strokeWidth={1.5}
        className="size-4 transition-colors group-hover:text-vinho-claro"
      />
      <span className="sr-only">{rotulos.voltar}</span>
      <span aria-hidden className="tabular-nums">
        <span className="text-foreground">{doisDigitos(caso.indice)}</span>/
        {doisDigitos(caso.total)}
      </span>
    </Link>
  )
}

export function Proximo3({ caso, rotulos }: PropsMock) {
  const { anterior, proximo } = caso.vizinhos
  // No primeiro e no último caso, a posição na lista vai para este lado.
  const voltar: Lado = {
    href: "/casos",
    rotulo: `${doisDigitos(caso.indice)}/${doisDigitos(caso.total)}`,
    titulo: rotulos.voltar,
  }
  const ladoDe = (vizinho: typeof anterior, rotulo: string): Lado =>
    vizinho
      ? {
          href: linkCaso(vizinho.slug),
          meta: `${vizinho.projeto} · ${vizinho.data}`,
          rotulo,
          titulo: vizinho.titulo,
        }
      : voltar
  const completo = Boolean(anterior && proximo)
  return (
    <nav
      aria-label={`${rotulos.anterior} / ${rotulos.proximo}`}
      className={cn(
        "grid grid-cols-2 border-y border-border",
        completo && "md:grid-cols-[1fr_auto_1fr]",
      )}
    >
      <Ponta lado={ladoDe(anterior, rotulos.anterior)} />
      {completo ? <Meio caso={caso} rotulos={rotulos} /> : null}
      <Ponta direita lado={ladoDe(proximo, rotulos.proximo)} />
    </nav>
  )
}
