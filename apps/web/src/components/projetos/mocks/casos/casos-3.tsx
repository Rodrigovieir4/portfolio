"use client"

import Image from "next/image"
import { type FocusEvent, type RefObject, useEffect, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 3, "cartas empilhadas" (30/12): cada caso é uma carta larga e
 * baixa (a foto de um lado; data, título, resumo e números do outro) que
 * fica presa sob o cabeçalho enquanto a próxima sobe por cima. A de baixo
 * encolhe um pouco e escurece, e cada uma para 8px abaixo da anterior, para
 * a pilha mostrar a beirada de todas. A rolagem é a de uma lista comum
 * (carta de 288px e passo de 24px): oito casos dão umas três telas. No
 * celular é uma lista simples, sem prender. Sem movimento ou em máquina
 * fraca, a pilha fica, mas sem encolher nem escurecer.
 */

const PARADO = "(prefers-reduced-motion: reduce)"
const LARGO = "(min-width: 768px)"

/** Onde cada carta para: 80px (cabeçalho + respiro) e mais 8px por carta. */
const TOPO = [
  "md:top-20",
  "md:top-22",
  "md:top-24",
  "md:top-26",
  "md:top-28",
  "md:top-30",
  "md:top-32",
  "md:top-34",
]

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/**
 * Quanto cada carta já chegou ao lugar onde para (0 longe, 1 presa), pela
 * distância até o seu `top` medida na altura de uma carta.
 */
function chegadas(itens: HTMLElement[]) {
  return itens.map((li) => {
    const alvo = Number.parseFloat(getComputedStyle(li).top) || 0
    const falta = li.getBoundingClientRect().top - alvo
    return Math.min(Math.max(1 - falta / li.offsetHeight, 0), 1)
  })
}

/** Encolhe e escurece cada carta pelo tanto de cartas que já subiram nela. */
function empilhar(itens: HTMLElement[]) {
  const largo = matchMedia(LARGO).matches
  const chegou = largo ? chegadas(itens) : []
  itens.forEach((li, i) => {
    const carta = li.firstElementChild as HTMLElement | null
    const sombra = carta?.querySelector<HTMLElement>("[data-sombra]")
    if (!carta || !sombra) return
    const cima = chegou.slice(i + 1).reduce((soma, p) => soma + p, 0)
    carta.style.transform = cima ? `scale(${1 - 0.03 * Math.min(cima, 3)})` : ""
    sombra.style.opacity = String(Math.min(cima, 1.5) * 0.4)
  })
}

function usePilha() {
  const pilha = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const area = areaDeRolagem()
    const ul = pilha.current
    if (!area || !ul || matchMedia(PARADO).matches || maquinaLeve()) return
    const itens = [...ul.children] as HTMLElement[]
    let quadro = 0
    const pedir = () => {
      quadro ||= requestAnimationFrame(() => {
        quadro = 0
        empilhar(itens)
      })
    }
    pedir()
    area.addEventListener("scroll", pedir, { passive: true })
    addEventListener("resize", pedir)
    return () => {
      cancelAnimationFrame(quadro)
      area.removeEventListener("scroll", pedir)
      removeEventListener("resize", pedir)
    }
  }, [])
  return pilha
}

/**
 * Pelo teclado (inclusive voltando com Shift+Tab), a carta em foco pode
 * estar coberta pelas de cima: a rolagem volta até ela parar descoberta.
 */
function mostrarEmFoco(evento: FocusEvent<HTMLUListElement>) {
  const area = areaDeRolagem()
  const li = evento.target.closest("li")
  // Só pelo teclado: no clique, a carta já está à vista.
  if (!evento.target.matches(":focus-visible")) return
  if (!area || !li || !matchMedia(LARGO).matches) return
  const itens = [...evento.currentTarget.children] as HTMLElement[]
  const indice = itens.indexOf(li)
  const inicio = evento.currentTarget.getBoundingClientRect().top
  const passo = Number.parseFloat(getComputedStyle(evento.currentTarget).rowGap)
  const natural = itens
    .slice(0, indice)
    .reduce((soma, item) => soma + item.offsetHeight + passo, inicio)
  const alvo = Number.parseFloat(getComputedStyle(li).top) || 0
  area.scrollTop += natural - alvo
}

/** Até três números do caso, em Anton, no pé da carta. */
function Numeros({ metricas }: { metricas: CasoCartao["metricas"] }) {
  return (
    <span className="flex gap-8">
      {metricas.slice(0, 3).map((m, i) => (
        <span
          key={m.rotulo}
          className={cn("flex flex-col gap-1", i > 0 && "hidden lg:flex")}
        >
          <span className="font-numeros text-3xl leading-none text-foreground">
            {m.valor}
          </span>
          <span className="line-clamp-2 max-w-44 text-xs text-muted-foreground">
            {m.rotulo}
          </span>
        </span>
      ))}
    </span>
  )
}

/** A foto do caso (ou o vídeo, que roda no hover) no lado da carta. */
function Foto({
  caso,
  filme,
}: {
  caso: CasoCartao
  filme: RefObject<HTMLVideoElement | null>
}) {
  return (
    <span className="relative m-2 aspect-5/2 shrink-0 overflow-hidden rounded-lg bg-background md:m-3 md:aspect-auto md:w-2/5">
      {caso.video ? (
        <video
          ref={filme}
          src={caso.video}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      {caso.foto ? (
        <Image
          src={caso.foto}
          alt=""
          fill
          sizes="(min-width: 1280px) 30rem, (min-width: 768px) 40vw, 100vw"
          className={cn(
            "object-cover object-left-top transition-[opacity,scale] duration-700 ease-out-expo",
            caso.video ? "group-hover:opacity-0" : "group-hover:scale-105",
          )}
        />
      ) : null}
    </span>
  )
}

interface PropsCarta {
  caso: CasoCartao
  indice: number
  ler: string
  total: number
}

/** Data e posição, título, uma linha de resumo e os números. */
function Corpo({ caso, indice, ler, total }: PropsCarta) {
  return (
    <span className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-6 md:p-8 md:pl-5">
      <span className="flex items-baseline justify-between gap-4 font-mono text-xs text-muted-foreground">
        <span>
          <span className="text-vinho-claro">❯</span> {caso.data}
        </span>
        <span className="tabular-nums">
          {doisDigitos(indice + 1)}/{doisDigitos(total)}
        </span>
      </span>
      <span className="flex flex-col gap-2">
        <span className="line-clamp-2 text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          {caso.titulo}
        </span>
        <span className="line-clamp-2 max-w-2xl text-sm text-pretty text-muted-foreground">
          {caso.resumo}
        </span>
      </span>
      <span className="flex items-end justify-between gap-6">
        <Numeros metricas={caso.metricas} />
        <span className="shrink-0 font-mono text-xs text-vinho-claro transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-focus-visible:translate-x-1">
          {ler} →
        </span>
      </span>
    </span>
  )
}

function Carta(props: PropsCarta) {
  const { caso } = props
  const filme = useRef<HTMLVideoElement>(null)
  const tocar = () => {
    // O navegador pode recusar o play (economia de dados): fica a foto.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    filme.current?.pause()
  }
  return (
    <Link
      href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
      onPointerEnter={tocar}
      onPointerLeave={parar}
      onFocus={tocar}
      onBlur={parar}
      className="group relative flex origin-top flex-col overflow-hidden rounded-2xl border border-border bg-card md:h-72 md:flex-row"
    >
      <Foto caso={caso} filme={filme} />
      <Corpo {...props} />
      <span
        data-sombra
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-void opacity-0"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </Link>
  )
}

export function Casos3({ projeto, rotulos }: PropsMock) {
  const pilha = usePilha()
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section className="flex flex-col gap-10 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <ul ref={pilha} onFocus={mostrarEmFoco} className="flex flex-col gap-6">
        {casos.map((caso, i) => (
          <li
            key={caso.slug}
            className={cn("md:sticky", TOPO[Math.min(i, TOPO.length - 1)])}
          >
            <Carta
              caso={caso}
              indice={i}
              ler={rotulos.ler}
              total={casos.length}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
