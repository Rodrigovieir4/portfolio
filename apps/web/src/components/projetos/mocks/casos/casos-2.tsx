"use client"

import {
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import Image from "next/image"
import { type FocusEvent, type PointerEvent, useRef, useState } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * Casos 2, "índice" (30/12): os casos como o índice de uma revista, uma
 * linha por caso (número, título grande, o primeiro número do caso e a
 * data), separadas por fios. Com o mouse, a foto do caso aparece e segue o
 * cursor com mola e um giro leve; o título anda, o ❯ acende, o laser corre
 * embaixo da linha e as outras apagam. Pelo teclado (ou sem movimento) a
 * foto aparece parada na margem do rótulo. No toque, a linha só navega.
 */

const MOLA = { damping: 24, mass: 0.5, stiffness: 220 }
/** Folga entre o cursor e a foto (e entre a foto parada e a lista). */
const FOLGA = 40

const doisDigitos = (n: number) => String(n).padStart(2, "0")

type Ponteiro = PointerEvent<HTMLElement>

/** Onde a foto fica e como chega lá: com mola ou de uma vez. */
function usePosicao() {
  const previa = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, MOLA)
  const y = useSpring(0, MOLA)
  const inclinar = useTransform(useVelocity(x), [-1600, 1600], [-9, 9])
  const giro = useSpring(inclinar, MOLA)
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, 0) rotate(${giro}deg)`
  // A regra do projeto proíbe o atributo style: o transform vai pela ref.
  useMotionValueEvent(transform, "change", (valor) => {
    if (previa.current) previa.current.style.transform = valor
  })
  const ir = (alvo: { x: number; y: number }, pular: boolean) => {
    x[pular ? "jump" : "set"](alvo.x)
    y[pular ? "jump" : "set"](alvo.y)
  }
  return { ir, previa }
}

/**
 * A foto que acompanha o índice. Cada foto tem o tamanho natural dela
 * (deitada ou em pé), centrada no ponto; segue o cursor ao lado dele e vira
 * para a esquerda quando não cabe. Parada, vai para a margem do rótulo, ou
 * para a ponta direita da linha quando a margem não existe.
 */
function usePrevia() {
  const parado = useReducedMotion()
  const lista = useRef<HTMLDivElement>(null)
  const atual = useRef<null | number>(null)
  const [ativo, setAtivo] = useState<null | number>(null)
  const { ir, previa } = usePosicao()
  const tamanho = () => {
    const foto = previa.current?.children[atual.current ?? -1]
    const caixa = foto?.getBoundingClientRect()
    return { a: caixa?.height ?? 0, l: caixa?.width ?? 0 }
  }
  const seguir = (e: Ponteiro, pular: boolean) => {
    const caixa = lista.current?.getBoundingClientRect()
    if (!caixa) return
    const { l } = tamanho()
    const cx = e.clientX - caixa.left
    const cabe = cx + FOLGA + l <= caixa.width
    const x = cabe ? cx + FOLGA + l / 2 : cx - FOLGA - l / 2
    ir({ x, y: e.clientY - caixa.top }, pular)
  }
  const parar = (linha: HTMLElement) => {
    const caixa = lista.current?.getBoundingClientRect()
    if (!caixa) return
    const { a, l } = tamanho()
    const margem = caixa.left >= l + FOLGA * 1.5
    const meio = linha.getBoundingClientRect().top - caixa.top
    const y = Math.max(meio + linha.offsetHeight / 2, a / 2 + FOLGA)
    ir({ x: margem ? -(FOLGA + l / 2) : caixa.width - l / 2, y }, true)
  }
  const acender = (i: null | number) => {
    atual.current = i
    setAtivo(i)
  }
  const entrar = (e: Ponteiro, i: number) => {
    if (e.pointerType !== "mouse") return
    const pular = atual.current === null
    acender(i)
    if (parado) parar(e.currentTarget)
    else seguir(e, pular)
  }
  const mover = (e: Ponteiro) => {
    if (e.pointerType === "mouse" && !parado && atual.current !== null)
      seguir(e, false)
  }
  const focar = (e: FocusEvent<HTMLElement>, i: number) => {
    if (!e.currentTarget.matches(":focus-visible")) return
    acender(i)
    parar(e.currentTarget)
  }
  return { acender, ativo, entrar, focar, lista, mover, previa }
}

/** As fotos, uma em cima da outra; só a do caso ativo aparece. */
function Previa({
  ativo,
  casos,
  previa,
}: {
  ativo: null | number
  casos: CasoCartao[]
  previa: ReturnType<typeof usePrevia>["previa"]
}) {
  return (
    <span
      ref={previa}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 hidden pointer-fine:block"
    >
      {casos.map((caso, i) => (
        <span
          key={caso.slug}
          className={cn(
            "absolute -translate-1/2 transition-[opacity,scale] duration-500 ease-out-expo",
            ativo === i ? "scale-100 opacity-100" : "scale-90 opacity-0",
          )}
        >
          {caso.foto ? (
            <Image
              src={caso.foto}
              alt=""
              width={540}
              height={1200}
              sizes="320px"
              className="block h-auto max-h-80 w-auto max-w-80 rounded-xl shadow-2xl shadow-background"
            />
          ) : null}
          <span className="absolute inset-0 borda-laser rounded-xl" />
        </span>
      ))}
    </span>
  )
}

/** O primeiro número do caso: o valor em Anton e o rótulo em mono. */
function Metrica({ metrica }: { metrica?: CasoCartao["metricas"][number] }) {
  if (!metrica) return <span className="hidden md:block" />
  return (
    <span className="col-start-2 flex items-baseline gap-2.5 md:col-start-auto md:flex-col md:gap-1.5">
      <span className="shrink-0 font-numeros text-xl leading-none md:text-2xl">
        {metrica.valor}
      </span>
      <span className="line-clamp-2 font-mono text-xs text-muted-foreground">
        {metrica.rotulo}
      </span>
    </span>
  )
}

/** Uma linha do índice: um link para o caso. */
function Linha({
  caso,
  eventos,
  numero,
}: {
  caso: CasoCartao
  eventos: {
    onBlur: () => void
    onFocus: (e: FocusEvent<HTMLElement>) => void
    onPointerEnter: (e: Ponteiro) => void
  }
  numero: string
}) {
  return (
    <Link
      data-linha
      href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
      {...eventos}
      className="group/linha relative grid grid-cols-[2.25rem_1fr] items-baseline gap-x-3 gap-y-3 py-7 md:grid-cols-[3rem_1fr_11rem_9rem] md:gap-x-6 md:py-9"
    >
      <span className="font-mono text-xs text-muted-foreground tabular-nums transition-colors duration-500 group-hover/linha:text-vinho-claro group-focus-visible/linha:text-vinho-claro">
        {numero}
      </span>
      <span className="relative text-2xl font-semibold tracking-tight text-balance md:text-3xl lg:text-2xl xl:text-4xl">
        <span
          aria-hidden
          className="absolute top-0 left-0 -translate-x-4 text-vinho-claro opacity-0 transition duration-500 ease-out-expo group-hover/linha:translate-x-0 group-hover/linha:opacity-100 group-focus-visible/linha:translate-x-0 group-focus-visible/linha:opacity-100"
        >
          ❯
        </span>
        <span className="block pr-9 transition-transform duration-500 ease-out-expo group-hover/linha:translate-x-9 group-focus-visible/linha:translate-x-9 xl:pr-11 xl:group-hover/linha:translate-x-11 xl:group-focus-visible/linha:translate-x-11">
          {caso.titulo}
        </span>
      </span>
      <Metrica metrica={caso.metricas[0]} />
      <span className="col-start-2 font-mono text-xs text-muted-foreground md:col-start-auto md:text-right">
        {caso.data}
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover/linha:scale-x-100 group-focus-visible/linha:scale-x-100"
      />
    </Link>
  )
}

/** O índice: as linhas e a foto que anda por cima delas. */
function Indice({ casos }: { casos: CasoCartao[] }) {
  const { acender, ativo, entrar, focar, lista, mover, previa } = usePrevia()
  return (
    <div
      ref={lista}
      onPointerMove={mover}
      onPointerLeave={() => acender(null)}
      className="group/lista relative lg:col-span-9"
    >
      <ul className="-mt-7 border-b border-border md:-mt-9">
        {casos.map((caso, i) => (
          <li
            key={caso.slug}
            className="border-t border-border transition-opacity duration-500 group-has-focus-visible/lista:opacity-30 first:border-t-0 has-focus-visible:opacity-100 pointer-fine:group-hover/lista:opacity-30 pointer-fine:hover:opacity-100"
          >
            <Surgir>
              <Linha
                caso={caso}
                numero={doisDigitos(i + 1)}
                eventos={{
                  onBlur: () => acender(null),
                  onFocus: (e) => focar(e, i),
                  onPointerEnter: (e) => entrar(e, i),
                }}
              />
            </Surgir>
          </li>
        ))}
      </ul>
      <Previa ativo={ativo} casos={casos} previa={previa} />
    </div>
  )
}

export function Casos2({ projeto, rotulos }: PropsMock) {
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section
      data-mock-casos
      className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3 lg:col-span-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {doisDigitos(casos.length)}
        </span>
      </h2>
      <Indice casos={casos} />
    </section>
  )
}
