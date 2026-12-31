"use client"

import { motion, MotionConfig } from "motion/react"

import { type PropsMock, Numero, ROTULO } from "../partes"

/*
 * Números, variante 2: "manchete". Cada número é uma linha da seção, entre
 * fios, ao lado do rótulo: o número em Anton, alinhado à direita, encosta
 * na frase dele, que vem no tamanho de um título. Lido em sequência, vira
 * uma pauta: "6 · verificações por recibo". As linhas entram uma depois da
 * outra e os números contam. Com um número só, fica uma linha; com
 * quatro, quatro. No celular, o número vem em cima e a frase embaixo.
 */

export function Numeros2({ caso, rotulos }: PropsMock) {
  if (caso.metricas.length === 0) return null
  return (
    <MotionConfig reducedMotion="user">
      <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
        <h2 className={`${ROTULO} lg:col-span-3`}>{rotulos.numeros}</h2>
        <dl className="flex flex-col border-b border-border lg:col-span-9">
          {caso.metricas.map((m, i) => (
            <motion.div
              key={m.rotulo}
              initial={{ filter: "blur(6px)", opacity: 0, y: 24 }}
              whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
              viewport={{ margin: "-10% 0px", once: true }}
              transition={{ delay: i * 0.1, duration: 0.8, ease: "circOut" }}
              className="grid gap-4 border-t border-border py-8 first:border-t-0 first:pt-0 md:grid-cols-9 md:items-baseline md:gap-x-8 md:py-10 md:first:pt-0"
            >
              <dt className="text-2xl font-semibold tracking-tight text-balance md:col-span-5 md:col-start-5 md:row-start-1 lg:text-4xl">
                {m.rotulo}
              </dt>
              <dd className="order-first font-numeros text-7xl leading-none whitespace-nowrap md:order-none md:col-span-4 md:row-start-1 md:text-right lg:text-8xl">
                <Numero valor={m.valor} />
              </dd>
            </motion.div>
          ))}
        </dl>
      </section>
    </MotionConfig>
  )
}
