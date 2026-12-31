"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, Surgir } from "../partes"
import {
  comprimento,
  Data,
  LinkDoProjeto,
  LinkPost,
  pastaCasos,
  posicao,
  SetaVoltar,
} from "./comum"

/*
 * Topo 5, "barra": uma barra de terminal na largura toda abre a página,
 * com o caminho (`❯ casos / o-slug`, o ❯ e "casos" voltam para a lista) e,
 * à direita, a paginação entre casos: no hover de uma seta, o título do
 * caso vizinho desliza para fora dela. Um feixe corre pelo fio da barra
 * na abertura. Embaixo, o título à esquerda e, à direita, o resumo com o
 * projeto (com o ponto do "no ar"), a stack e a data.
 */

const TITULO = {
  curto: "lg:text-8xl",
  longo: "lg:text-5xl",
  medio: "lg:text-7xl",
}

const SETA =
  "group/seta flex items-center gap-2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"

/** Uma seta da paginação; sem vizinho, fica apagada. */
function Vizinho({
  caso,
  lado,
  rotulo,
}: {
  caso?: CasoCartao
  lado: "anterior" | "proximo"
  rotulo: string
}) {
  const Icone = lado === "anterior" ? ChevronLeft : ChevronRight
  const icone = <Icone aria-hidden strokeWidth={1.5} className="size-5" />
  if (!caso) return <span className="p-1 text-border">{icone}</span>
  return (
    <Link
      href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
      aria-label={`${rotulo}: ${caso.titulo}`}
      className={cn(SETA, lado === "anterior" && "flex-row-reverse")}
    >
      <span className="hidden max-w-0 truncate opacity-0 transition-[max-width,opacity] duration-500 ease-out-expo group-hover/seta:max-w-64 group-hover/seta:opacity-100 group-focus-visible/seta:max-w-64 group-focus-visible/seta:opacity-100 lg:block">
        {caso.titulo}
      </span>
      {icone}
    </Link>
  )
}

function Barra({ caso, idioma, rotulos }: PropsMock) {
  const reduzido = useReducedMotion()
  return (
    <nav className="relative flex items-center justify-between gap-4 border-b border-border pb-3 font-mono text-sm">
      <p className="flex min-w-0 items-baseline gap-2">
        <SetaVoltar rotulos={rotulos} />
        <Link
          href="/casos"
          className="text-muted-foreground transition-colors hover:text-foreground"
        >
          {pastaCasos(idioma)}
        </Link>
        <span aria-hidden className="text-vinho-claro">
          /
        </span>
        <span className="truncate">{caso.slug}</span>
      </p>
      <div className="flex shrink-0 items-center gap-1 text-xs tabular-nums">
        <Vizinho
          caso={caso.vizinhos.anterior}
          lado="anterior"
          rotulo={rotulos.anterior}
        />
        <span className="text-muted-foreground">{posicao(caso)}</span>
        <Vizinho
          caso={caso.vizinhos.proximo}
          lado="proximo"
          rotulo={rotulos.proximo}
        />
      </div>
      <motion.span
        aria-hidden
        initial={reduzido ? false : { left: "0%" }}
        animate={{ left: "calc(100% - 2.5rem)" }}
        transition={{ delay: 0.2, duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        className="absolute -bottom-px h-px w-10 bg-vinho-claro luz-vinho-fraca"
      />
    </nav>
  )
}

/** O projeto com o ponto do "no ar", a stack e a data, em mono. */
function Dados(props: PropsMock) {
  const { caso } = props
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground uppercase">
      <span className="flex items-center gap-2 text-foreground">
        {caso.projeto.aoVivo ? (
          <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro motion-reduce:animate-none" />
        ) : null}
        <LinkDoProjeto caso={caso} />
      </span>
      <span>{caso.stack.join(" · ")}</span>
      <Data caso={caso} />
      <LinkPost {...props} />
    </p>
  )
}

export function Topo5(props: PropsMock) {
  const { caso } = props
  return (
    <header className="flex flex-col gap-8">
      <Barra {...props} />
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
        <Surgir atraso={0.1} className="lg:col-span-7">
          <h1
            className={cn(
              "text-5xl font-semibold tracking-tight text-balance md:text-7xl",
              TITULO[comprimento(caso.titulo)],
            )}
          >
            {caso.titulo}
          </h1>
        </Surgir>
        <Surgir atraso={0.25} className="flex flex-col gap-5 lg:col-span-5">
          <p className="text-lg leading-snug text-pretty text-muted-foreground">
            {caso.resumo}
          </p>
          <Dados {...props} />
        </Surgir>
      </div>
    </header>
  )
}
