"use client"

import { useInView } from "motion/react"
import { useRef, useSyncExternalStore } from "react"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 7, "traço" (30/12): frases grandes, uma por linha, separadas
 * por fios. Quando cada uma entra na tela, uma luz vinho corre pelo fio de
 * cima (o primeiro é o fio da própria seção) e um visto fino se desenha à
 * esquerda. O termo-chave (o que vem antes do primeiro ":" ou ",") fica
 * claro; o resto, apagado. Sem movimento, tudo já desenhado.
 */

const nadaMuda = () => () => {}

/** Movimento permitido; no servidor, não (tudo parado e visível). */
function useMovimento() {
  return useSyncExternalStore(
    nadaMuda,
    () => matchMedia("(prefers-reduced-motion: no-preference)").matches,
    () => false,
  )
}

/** `true` até o elemento entrar na tela (só com movimento). */
function useEspera<T extends Element>() {
  const ref = useRef<T>(null)
  const movimento = useMovimento()
  const visto = useInView(ref, { margin: "0px 0px -15% 0px", once: true })
  return { espera: movimento && !visto, ref }
}

/** "Infraestrutura AWS: App Runner…" → ["Infraestrutura AWS", ": App…"]. */
function partir(frase: string) {
  const [, termo = frase, resto = ""] = /^(.+?)([:,]\s.*)$/su.exec(frase) ?? []
  return { resto, termo }
}

/** Um fio com a luz que passa uma vez quando ele aparece. */
function Fio() {
  const { espera, ref } = useEspera<HTMLSpanElement>()
  return (
    <span
      ref={ref}
      aria-hidden
      data-espera={espera ? "" : undefined}
      className="group/fio absolute inset-x-0 top-0 h-px overflow-hidden bg-border"
    >
      <span className="absolute inset-y-0 left-0 w-1/4 translate-x-[400%] bg-linear-to-r from-transparent via-vinho-claro to-transparent transition-transform duration-[1600ms] ease-in-out group-data-espera/fio:-translate-x-full group-data-espera/fio:duration-0" />
    </span>
  )
}

/** O visto, desenhado do pé até a ponta. */
function Visto() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 12"
      className="mt-2.5 h-3 w-4 text-vinho-claro md:mt-3.5"
      fill="none"
    >
      <path
        d="M1 6.5 5.5 11 15 1"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-[stroke-dashoffset] delay-300 duration-700 ease-out-expo [stroke-dasharray:1] [stroke-dashoffset:0] group-data-espera:delay-0 group-data-espera:duration-0 group-data-espera:[stroke-dashoffset:1]"
      />
    </svg>
  )
}

function Item({ item, primeiro }: { item: string; primeiro: boolean }) {
  const { espera, ref } = useEspera<HTMLLIElement>()
  const { resto, termo } = partir(item)
  return (
    <li
      ref={ref}
      data-espera={espera ? "" : undefined}
      className="group relative grid grid-cols-[1.75rem_1fr] py-8 first:pt-0 last:pb-0 md:grid-cols-[2.75rem_1fr] md:py-10"
    >
      {primeiro ? null : <Fio />}
      <Visto />
      <p className="text-2xl leading-snug tracking-tight text-pretty transition-[opacity,translate] delay-150 duration-1000 ease-out-expo group-data-espera:translate-y-2 group-data-espera:opacity-0 group-data-espera:delay-0 group-data-espera:duration-0 md:text-3xl">
        <span className="text-foreground">{termo}</span>
        <span className="text-muted-foreground">{resto}</span>
      </p>
    </li>
  )
}

export function Destaques7({ projeto, rotulos }: PropsMock) {
  return (
    <section className="relative grid gap-8 pt-10 lg:grid-cols-12 lg:gap-12">
      {/* O fio da seção é o primeiro traço: a luz passa nele também. */}
      <Fio />
      <div className="self-start lg:sticky lg:top-28 lg:col-span-3">
        <h2 className={ROTULO}>{rotulos.destaques}</h2>
      </div>
      <ol className="lg:col-span-9">
        {projeto.destaques.map((item, i) => (
          <Item key={item} item={item} primeiro={i === 0} />
        ))}
      </ol>
    </section>
  )
}
