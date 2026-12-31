"use client"

import { motion, MotionConfig } from "motion/react"

import { cn } from "@/lib/utils"

import { type PropsMock, Numero, ROTULO } from "../partes"

/*
 * Números, variante 1: "faixa". Uma faixa suíça pendurada no fio da seção:
 * cada número numa coluna, com fios finos entre elas; o rótulo no alto e o
 * número embaixo, todos na mesma linha de base. Quando a faixa entra na
 * tela, um traço de laser corre no fio de cima de cada coluna, uma depois
 * da outra, e os números contam. O número cresce com a largura da coluna
 * (container query), então 2, 3 ou 4 números enchem a faixa; com um só,
 * número e rótulo vão nas duas pontas, sem vão.
 */

type Metrica = PropsMock["caso"]["metricas"][number]

/** Colunas por quantidade de números (literais, pelo Tailwind). */
const COLUNAS = [
  "",
  "grid-cols-1",
  "grid-cols-2",
  "grid-cols-1 md:grid-cols-3",
  "grid-cols-2",
]

/** Fios e recuo de cada célula, conforme a posição na grade. */
function fios(i: number, total: number) {
  if (total === 3)
    return cn(i > 0 && "border-t md:border-t-0 md:border-l md:pl-8")
  return cn(i % 2 === 1 && "border-l pl-5 md:pl-8", i >= 2 && "border-t")
}

function Celula(props: { i: number; metrica: Metrica; total: number }) {
  const { i, metrica, total } = props
  const sozinho = total === 1
  return (
    <div
      className={cn(
        "@container relative flex flex-col justify-between gap-10 border-border pt-8 pr-5 pb-8 md:pt-10 md:pr-8",
        fios(i, total),
        sozinho && "md:flex-row-reverse md:items-end",
      )}
    >
      <motion.span
        aria-hidden
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ margin: "0px 0px -20% 0px", once: true }}
        transition={{ delay: 0.2 + i * 0.15, duration: 1.1, ease: "circOut" }}
        className="absolute -top-px left-0 h-px w-16 origin-left bg-vinho-claro luz-vinho-fraca"
      />
      <dt
        className={cn(
          "max-w-64 text-sm text-pretty text-muted-foreground",
          sozinho && "md:max-w-md md:text-right md:text-2xl md:text-balance",
        )}
      >
        {metrica.rotulo}
      </dt>
      <dd className="font-numeros text-4xl leading-none whitespace-nowrap @3xs:text-6xl @xs:text-7xl @sm:text-8xl">
        <Numero valor={metrica.valor} />
      </dd>
    </div>
  )
}

export function Numeros1({ caso, rotulos }: PropsMock) {
  const { metricas } = caso
  const total = metricas.length
  if (total === 0) return null
  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-border lg:grid lg:grid-cols-12 lg:gap-12">
        <h2 className={cn(ROTULO, "pt-10 lg:col-span-3")}>{rotulos.numeros}</h2>
        <dl
          className={cn(
            "mt-8 grid border-y border-border lg:col-span-9 lg:mt-0 lg:border-t-0",
            COLUNAS[total],
          )}
        >
          {metricas.map((m, i) => (
            <Celula key={m.rotulo} i={i} metrica={m} total={total} />
          ))}
        </dl>
      </section>
    </MotionConfig>
  )
}
