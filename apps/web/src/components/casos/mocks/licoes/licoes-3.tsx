"use client"

import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Lições 3, cartões finos: as lições numa faixa só, dividida por fios, um
 * cartão por lição. Em cada um, o ❯ no alto e a frase embaixo, presos às
 * pontas: a sobra de altura fica entre os dois, nunca embaixo. No hover, o
 * cartão clareia, o ❯ anda e o laser dá a volta na borda. Os cartões
 * entram um depois do outro.
 */

/**
 * Colunas por quantidade de lições, para a faixa fechar sem buraco. Todo
 * caso tem 3 hoje; outra quantidade empilha.
 */
const COLUNAS: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
}

function Cartao({ indice, licao }: { indice: number; licao: string }) {
  const parado = useReducedMotion()
  return (
    <motion.li
      initial={parado ? false : { filter: "blur(6px)", opacity: 0, y: 24 }}
      whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      viewport={{ margin: "-10% 0px", once: true }}
      transition={{
        delay: indice * 0.1,
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex flex-col justify-between gap-8 p-6 transition-colors duration-500 hover:bg-card md:min-h-64 md:gap-10 md:p-8"
    >
      <span
        aria-hidden
        className="font-mono text-lg text-vinho-claro transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
      >
        ❯
      </span>
      <p className="text-xl leading-snug tracking-tight text-pretty md:text-2xl md:leading-snug">
        {licao}
      </p>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
    </motion.li>
  )
}

export function Licoes3({ caso, rotulos }: PropsMock) {
  const total = caso.licoes.length
  if (total === 0) return null
  return (
    <section className="flex flex-col gap-10 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.licoes}</h2>
      <ol
        className={cn(
          "grid divide-y divide-border overflow-hidden rounded-2xl border border-border md:divide-x md:divide-y-0",
          COLUNAS[total],
        )}
      >
        {caso.licoes.map((licao, i) => (
          <Cartao key={licao} indice={i} licao={licao} />
        ))}
      </ol>
    </section>
  )
}
