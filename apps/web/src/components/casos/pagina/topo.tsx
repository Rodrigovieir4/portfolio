"use client"

import { motion, useReducedMotion } from "motion/react"
import { Fragment } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsCaso } from "./partes"
import {
  comprimento,
  Data,
  LinkDoProjeto,
  LinkPost,
  posicao,
} from "./topo-partes"

/*
 * O topo, "centrado" (escolhido em 01/01): tudo no eixo do meio. Em cima, `❯ cd
 * ..` é o caminho de volta (o ❯ vira no hover). O título entra palavra a
 * palavra, subindo e entrando em foco, e termina no cursor de bloco do
 * terminal, que pisca quatro vezes. Embaixo, o resumo e uma linha só em mono
 * com projeto, stack, data e posição.
 */

const SAIDA = [0.16, 1, 0.3, 1] as const

const TITULO = {
  curto: "md:text-7xl",
  longo: "md:text-6xl",
  medio: "md:text-6xl",
}

function CdVolta({ rotulos }: Pick<PropsCaso, "rotulos">) {
  return (
    <Link
      href="/casos"
      aria-label={rotulos.voltarCurto}
      className="group/voltar -m-2 rounded-md p-2 font-mono text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
    >
      <span
        aria-hidden
        className="inline-block text-vinho-claro transition-transform duration-500 ease-spring group-hover/voltar:rotate-180 group-focus-visible/voltar:rotate-180 motion-reduce:transition-none"
      >
        ❯
      </span>
      <span aria-hidden> cd ..</span>
    </Link>
  )
}

/** As palavras sobem uma a uma; o cursor chega depois da última. */
function Titulo({ titulo }: { titulo: string }) {
  const reduzido = useReducedMotion()
  const palavras = titulo.split(" ")
  const entrada = (i: number) => ({
    animate: { filter: "blur(0px)", opacity: 1, y: 0 },
    initial: reduzido
      ? false
      : { filter: "blur(8px)", opacity: 0, y: "0.35em" },
    transition: {
      delay: 0.1 + i * 0.06,
      duration: 0.8,
      ease: SAIDA,
    },
  })
  return (
    <h1
      className={cn(
        "max-w-5xl text-5xl font-semibold tracking-tight text-balance",
        TITULO[comprimento(titulo)],
      )}
    >
      <span className="sr-only">{titulo}</span>
      <span aria-hidden>
        {/* O espaço fica fora: dentro do inline-block ele some. */}
        {palavras.map((palavra, i) => (
          <Fragment key={i}>
            <motion.span {...entrada(i)} className="inline-block">
              {palavra}
            </motion.span>{" "}
          </Fragment>
        ))}
        <motion.span
          {...entrada(palavras.length)}
          className="inline-block h-[0.8em] w-[0.14em] bg-vinho-claro motion-safe:cursor-terminal"
        />
      </span>
    </h1>
  )
}

/** Projeto · stack · data · posição, numa linha só, centrada. */
function Linha(props: PropsCaso) {
  const { caso } = props
  const ponto = <span className="text-vinho-claro">·</span>
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground uppercase">
      <LinkDoProjeto caso={caso} className="text-foreground" />
      {ponto}
      <span>{caso.stack.join(" / ")}</span>
      {ponto}
      <Data caso={caso} />
      {ponto}
      <span className="tabular-nums">{posicao(caso)}</span>
      <LinkPost {...props} />
    </p>
  )
}

export function Topo(props: PropsCaso) {
  const reduzido = useReducedMotion()
  const depois = (atraso: number) => ({
    animate: { opacity: 1, y: 0 },
    initial: reduzido ? false : { opacity: 0, y: 12 },
    transition: { delay: atraso, duration: 0.8, ease: SAIDA },
  })
  return (
    <header className="flex flex-col items-center gap-5 text-center">
      <CdVolta rotulos={props.rotulos} />
      <Titulo titulo={props.caso.titulo} />
      <motion.p
        {...depois(0.6)}
        className="max-w-2xl text-lg leading-snug text-pretty text-muted-foreground xl:text-xl"
      >
        {props.caso.resumo}
      </motion.p>
      <motion.div {...depois(0.75)}>
        <Linha {...props} />
      </motion.div>
    </header>
  )
}
