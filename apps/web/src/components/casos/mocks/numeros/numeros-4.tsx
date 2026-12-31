"use client"

import { ArrowRight } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { type PropsMock, Numero, ROTULO } from "../partes"

/*
 * Números, variante 4: "antes → depois", num extrato. Cada número é uma
 * linha: a frase à esquerda, um pontilhado que corre até o valor e o valor
 * à direita. Quando o rótulo do caso já traz o "antes" ("cotas, antes 90,7
 * ms"; em inglês, "down from"), ele aparece antes do valor: o risco de
 * laser corta o número antigo, ele apaga, a seta entra e o novo aparece.
 * Sem "antes" no rótulo, fica só o valor (nada é inventado). No celular, a
 * frase vem em cima e os valores embaixo, sem o pontilhado.
 */

type Metrica = PropsMock["caso"]["metricas"][number]

const ANTES = /^(.+?),\s*(?:antes|down from|up from)\s+(\d.*)$/i

const VISTA = { margin: "-10% 0px", once: true } as const

/** Um passo da cena, com o atraso dele (o resto é igual em todos). */
const passo = (delay: number) =>
  ({ delay, duration: 0.7, ease: "circOut" }) as const

/** O valor antigo, cortado pelo risco e apagado em seguida. */
function Antes({ valor }: { valor: string }) {
  return (
    <motion.span
      aria-hidden
      initial={{ opacity: 1 }}
      whileInView={{ opacity: 0.4 }}
      viewport={VISTA}
      transition={passo(1.1)}
      className="relative font-numeros text-2xl leading-none whitespace-nowrap text-muted-foreground md:text-4xl"
    >
      {valor}
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VISTA}
        transition={passo(0.6)}
        className="absolute inset-x-0 top-1/2 h-0.5 origin-left bg-vinho-claro"
      />
    </motion.span>
  )
}

/** A seta e o valor novo, que entram depois do risco. */
function Depois({ comAntes, valor }: { comAntes: boolean; valor: string }) {
  return (
    <>
      {comAntes ? (
        <motion.span
          aria-hidden
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VISTA}
          transition={passo(1.3)}
        >
          <ArrowRight
            strokeWidth={1.25}
            className="size-6 text-vinho-claro md:size-8"
          />
        </motion.span>
      ) : null}
      <motion.span
        initial={{ filter: "blur(6px)", opacity: 0 }}
        whileInView={{ filter: "blur(0px)", opacity: 1 }}
        viewport={VISTA}
        transition={passo(comAntes ? 1.5 : 0.4)}
        className="font-numeros text-5xl leading-none whitespace-nowrap md:text-7xl"
      >
        <Numero valor={valor} />
      </motion.span>
    </>
  )
}

/** O pontilhado que corre da frase até o valor (computador). */
function Pontilhado() {
  return (
    <motion.span
      aria-hidden
      initial={{ clipPath: "inset(0 100% 0 0)" }}
      whileInView={{ clipPath: "inset(0 0% 0 0)" }}
      viewport={VISTA}
      transition={{ duration: 1.2, ease: "circOut" }}
      className="hidden h-px min-w-8 flex-1 border-b border-dotted border-foreground/30 md:block"
    />
  )
}

function Linha({ metrica }: { metrica: Metrica }) {
  const [, resto, antes] = ANTES.exec(metrica.rotulo) ?? []
  return (
    <div className="flex flex-col gap-4 border-b border-border py-7 md:flex-row md:items-baseline md:gap-6 md:py-9">
      <dt className="flex min-w-0 flex-1 items-baseline gap-6 text-lg">
        <span className="min-w-0 text-pretty">
          {resto ? (
            <>
              <span aria-hidden>{resto}</span>
              <span className="sr-only">{metrica.rotulo}</span>
            </>
          ) : (
            metrica.rotulo
          )}
        </span>
        <Pontilhado />
      </dt>
      <dd className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 md:flex-nowrap md:gap-x-6">
        {antes ? <Antes valor={antes} /> : null}
        <Depois comAntes={Boolean(antes)} valor={metrica.valor} />
      </dd>
    </div>
  )
}

export function Numeros4({ caso, rotulos }: PropsMock) {
  if (caso.metricas.length === 0) return null
  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-border lg:grid lg:grid-cols-12 lg:gap-12">
        <h2 className={`${ROTULO} pt-10 lg:col-span-3`}>{rotulos.numeros}</h2>
        <dl className="mt-4 lg:col-span-9 lg:mt-0">
          {caso.metricas.map((m) => (
            <Linha key={m.rotulo} metrica={m} />
          ))}
        </dl>
      </section>
    </MotionConfig>
  )
}
