"use client"

import { motion, useReducedMotion } from "motion/react"
import { type ReactNode } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"
import {
  comprimento,
  Data,
  LinkDoProjeto,
  LinkPost,
  ListaStack,
  posicao,
} from "./comum"

/*
 * Topo 4, "margem": os dados ficam numa coluna estreita à esquerda, como
 * anotação de margem, separados do título por um fio vertical. Na
 * abertura, um trecho de laser desce pelo fio e para no alto; o título e
 * o resumo ocupam o resto, alinhados por baixo com a margem. No celular,
 * a margem vira um bloco embaixo do resumo.
 */

const TITULO = {
  curto: "lg:text-8xl",
  longo: "lg:text-6xl",
  medio: "lg:text-7xl",
}

function Nota({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <dt className={ROTULO}>{rotulo}</dt>
      <dd className="text-sm text-foreground/85">{children}</dd>
    </div>
  )
}

/** O ❯ e "Todos os casos": o ❯ vira para trás no hover. */
function Voltar({ rotulos }: Pick<PropsMock, "rotulos">) {
  return (
    <Link
      href="/casos"
      className="group/voltar -m-2 flex w-fit items-center gap-2 rounded-md p-2 font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors hover:text-foreground focus-visible:text-foreground"
    >
      <span
        aria-hidden
        className="inline-block text-sm text-vinho-claro transition-transform duration-500 ease-spring group-hover/voltar:rotate-180 group-focus-visible/voltar:rotate-180 motion-reduce:transition-none"
      >
        ❯
      </span>
      {rotulos.voltar}
    </Link>
  )
}

/** O trecho de laser que desce pelo fio vertical e para no alto. */
function Feixe() {
  const reduzido = useReducedMotion()
  return (
    <motion.span
      aria-hidden
      initial={reduzido ? false : { top: "100%" }}
      animate={{ top: "0%" }}
      transition={{ delay: 0.2, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      className="absolute -right-px hidden h-12 w-px bg-vinho-claro luz-vinho-fraca lg:block"
    />
  )
}

function Margem(props: PropsMock) {
  const { caso, rotulos } = props
  return (
    <div className="relative order-2 flex flex-col justify-between gap-6 border-t border-border pt-5 lg:order-1 lg:col-span-3 lg:border-t-0 lg:border-r lg:pt-0 lg:pr-8">
      <Feixe />
      <div className="hidden lg:block">
        <Voltar rotulos={rotulos} />
      </div>
      <Surgir atraso={0.35} className="flex flex-col gap-5">
        <dl className="grid grid-cols-2 gap-5 lg:grid-cols-1">
          <Nota rotulo={rotulos.projeto}>
            <LinkDoProjeto caso={caso} />
          </Nota>
          <Nota rotulo={rotulos.stack}>
            <ListaStack caso={caso} />
          </Nota>
        </dl>
        <p className="flex flex-wrap gap-x-3 font-mono text-xs text-muted-foreground uppercase tabular-nums">
          <Data caso={caso} />
          <span className="text-vinho-claro">·</span>
          {posicao(caso)}
          <LinkPost {...props} />
        </p>
      </Surgir>
    </div>
  )
}

export function Topo4(props: PropsMock) {
  const { caso, rotulos } = props
  return (
    <header className="grid gap-6 lg:grid-cols-12 lg:gap-12">
      <div className="lg:hidden">
        <Voltar rotulos={rotulos} />
      </div>
      <div className="order-1 flex flex-col justify-end gap-5 lg:order-2 lg:col-span-9">
        <Surgir atraso={0.1}>
          <h1
            className={cn(
              "text-5xl font-semibold tracking-tight text-balance md:text-7xl",
              TITULO[comprimento(caso.titulo)],
            )}
          >
            {caso.titulo}
          </h1>
        </Surgir>
        <Surgir atraso={0.22}>
          <p className="max-w-3xl text-lg leading-snug text-pretty text-muted-foreground xl:text-xl">
            {caso.resumo}
          </p>
        </Surgir>
      </div>
      <Margem {...props} />
    </header>
  )
}
