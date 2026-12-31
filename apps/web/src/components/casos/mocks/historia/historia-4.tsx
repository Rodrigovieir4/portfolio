"use client"

import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import { type Chave, type Parte, tresPartes } from "./tres-partes"

/*
 * História 4, diff: as três partes como faixas de um diff, na largura toda.
 * Na calha, o sinal de cada uma: "−" no problema (apagado, o que saiu),
 * "+" na decisão (a faixa vinho, o que entrou) e o ❯ no resultado (a saída
 * do terminal). Ao entrar na tela, a faixa da decisão varre da esquerda
 * para a direita. O texto é o do site, não mono: só a calha é código.
 */

const SINAL: Record<Chave, string> = {
  decisao: "+",
  problema: "−",
  resultado: "❯",
}

/** A faixa vinho da decisão, varrendo da esquerda ao entrar na tela. */
function Varredura() {
  const parado = useReducedMotion()
  return (
    <>
      <motion.span
        aria-hidden
        initial={parado ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ margin: "-20% 0px", once: true }}
        transition={{ delay: 0.15, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 origin-left bg-vinho/15"
      />
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-px bg-vinho-claro"
      />
    </>
  )
}

function Faixa({ parte }: { parte: Parte }) {
  const { chave } = parte
  const apagada = chave === "problema"
  return (
    <div className="relative grid grid-cols-[1.5rem_1fr] gap-x-3 gap-y-3 border-b border-border px-4 py-6 last:border-b-0 md:grid-cols-[2rem_9rem_1fr] md:gap-x-6 md:px-6 md:py-8">
      {chave === "decisao" ? <Varredura /> : null}
      <span
        aria-hidden
        className={cn(
          "relative row-span-2 font-mono text-xl leading-7 md:row-span-1 md:leading-8",
          apagada ? "text-muted-foreground" : "text-vinho-claro",
        )}
      >
        {SINAL[chave]}
      </span>
      <h2 className={cn(ROTULO, "relative md:pt-2")}>{parte.rotulo}</h2>
      <p
        className={cn(
          "relative max-w-[60ch] text-lg leading-relaxed text-pretty md:col-start-3 md:row-start-1 md:text-xl md:leading-8",
          apagada ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {parte.texto}
      </p>
    </div>
  )
}

export function Historia4(props: PropsMock) {
  return (
    <section className="border-t border-border pt-10">
      <div className="overflow-hidden rounded-2xl border border-border bg-card/50">
        {tresPartes(props).map((parte) => (
          <Faixa key={parte.chave} parte={parte} />
        ))}
      </div>
    </section>
  )
}
