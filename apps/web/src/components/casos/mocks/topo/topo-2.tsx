"use client"

import { ArrowLeft } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { type ReactNode } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import {
  comprimento,
  Data,
  LinkDoProjeto,
  LinkPost,
  ListaStack,
  posicao,
} from "./comum"

/*
 * Topo 2, "manchete": o título na largura toda, como manchete, e embaixo
 * uma régua de fio fino com o resumo e as colunas de projeto e stack. Na
 * abertura, um feixe de laser varre o título da esquerda para a direita e
 * as letras aparecem atrás dele; depois o fio da régua se desenha.
 */

const TITULO = {
  curto: "md:text-7xl xl:text-8xl",
  longo: "md:text-6xl",
  medio: "md:text-7xl",
}

const SAIDA = [0.16, 1, 0.3, 1] as const

/** "← Todos os casos" à esquerda; data e posição à direita. */
function Barra({ caso, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground uppercase">
      <Link
        href="/casos"
        className="group/voltar -m-2 inline-flex items-center gap-2 rounded-md p-2 tracking-widest transition-colors hover:text-foreground focus-visible:text-foreground"
      >
        <ArrowLeft
          aria-hidden
          strokeWidth={1.5}
          className="size-3.5 text-vinho-claro transition-transform duration-300 ease-out-expo group-hover/voltar:-translate-x-1 group-focus-visible/voltar:-translate-x-1"
        />
        {rotulos.voltar}
      </Link>
      <span className="tabular-nums">
        <Data caso={caso} />
        <span className="text-vinho-claro"> · </span>
        {posicao(caso)}
      </span>
    </div>
  )
}

/** O título aparece atrás do feixe que o varre. */
function Manchete({ titulo }: { titulo: string }) {
  const reduzido = useReducedMotion()
  const duracao = { delay: 0.15, duration: 1.1, ease: SAIDA }
  return (
    <div className="relative">
      <motion.h1
        initial={reduzido ? false : { clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={duracao}
        className={cn(
          "max-w-6xl pb-1 text-5xl font-semibold tracking-tight text-balance",
          TITULO[comprimento(titulo)],
        )}
      >
        {titulo}
      </motion.h1>
      {reduzido ? null : (
        <motion.span
          aria-hidden
          initial={{ left: "0%", opacity: 1 }}
          animate={{ left: "100%", opacity: [1, 1, 0] }}
          transition={duracao}
          className="pointer-events-none absolute inset-y-0 w-px bg-vinho-claro luz-vinho"
        />
      )}
    </div>
  )
}

function Coluna({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <div className="flex flex-col gap-2">
      <dt className={ROTULO}>{rotulo}</dt>
      <dd className="text-sm text-foreground/85">{children}</dd>
    </div>
  )
}

/** A régua: o fio se desenha e embaixo vêm o resumo e as colunas. */
function Regua(props: PropsMock) {
  const { caso, rotulos } = props
  const reduzido = useReducedMotion()
  return (
    <div className="relative grid gap-6 pt-5 lg:grid-cols-12 lg:gap-12">
      <motion.span
        aria-hidden
        initial={reduzido ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.9, duration: 1.2, ease: SAIDA }}
        className="absolute inset-x-0 top-0 h-px origin-left bg-border"
      />
      <span
        aria-hidden
        className="absolute top-0 left-0 h-px w-10 bg-vinho-claro luz-vinho-fraca"
      />
      <p className="text-lg leading-snug text-pretty text-muted-foreground lg:col-span-7 xl:text-xl">
        {caso.resumo}
      </p>
      <dl className="grid grid-cols-2 gap-6 lg:col-span-5">
        <Coluna rotulo={rotulos.projeto}>
          <LinkDoProjeto caso={caso} />
          <LinkPost
            {...props}
            className="mt-2 block font-mono text-xs text-muted-foreground"
          />
        </Coluna>
        <Coluna rotulo={rotulos.stack}>
          <ListaStack caso={caso} />
        </Coluna>
      </dl>
    </div>
  )
}

export function Topo2(props: PropsMock) {
  return (
    <header className="flex flex-col gap-6">
      <Barra caso={props.caso} rotulos={props.rotulos} />
      <Manchete titulo={props.caso.titulo} />
      <Regua {...props} />
    </header>
  )
}
