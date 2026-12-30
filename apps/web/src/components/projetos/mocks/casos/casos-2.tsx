"use client"

import Image from "next/image"
import { type RefObject, useEffect, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 2, "linha do tempo" (30/12): um fio fino à esquerda que se enche de
 * vinho conforme a rolagem desce, com a ponta acesa como o laser da
 * trajetória do início. Cada caso é um marco: o ponto, o ❯ e o número
 * principal (em Anton) acendem quando o fio chega. No hover ou no foco, uma
 * prévia pequena da foto (ou o vídeo, mudo) se abre ao lado, num corte da
 * esquerda para a direita, sem mexer na altura da linha. Os casos já vêm em
 * ordem de data do conteúdo. Sem movimento ou em máquina fraca, o fio
 * aparece cheio e tudo aceso, parado.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/** Altura da tela (fração) em que o fio chega: a "agulha". */
const AGULHA = 0.6

interface Partes {
  fio: HTMLElement
  luz: HTMLElement
  pontos: Element[]
}

const centro = (el: Element) => {
  const r = el.getBoundingClientRect()
  return r.top + r.height / 2
}

/**
 * O fio vai do centro do primeiro ponto ao do último; o CSS (36px do topo
 * e do fim) é só o palpite de antes de medir.
 */
function ajustar(partes: Partes) {
  const { fio, luz, pontos } = partes
  const primeiro = pontos[0]
  const ultimo = pontos.at(-1)
  const raiz = fio.parentElement
  if (!primeiro || !ultimo || !raiz) return
  const topo = centro(primeiro) - raiz.getBoundingClientRect().top
  fio.style.top = `${topo}px`
  fio.style.height = `${centro(ultimo) - centro(primeiro)}px`
  fio.style.bottom = "auto"
  luz.style.top = `${topo}px`
}

/**
 * Enche o fio até a agulha e acende os marcos que ele já passou. Escreve
 * direto no DOM (sem estado), uma vez por quadro, com a área do ScrollArea.
 */
function acompanhar(partes: Partes) {
  const { fio, luz, pontos } = partes
  const enchido = fio.firstElementChild as HTMLElement | null
  const r = fio.getBoundingClientRect()
  const feito = Math.min(Math.max(innerHeight * AGULHA - r.top, 0), r.height)
  if (enchido) enchido.style.transform = `scaleY(${feito / (r.height || 1)})`
  luz.style.transform = `translateY(${feito}px)`
  luz.style.opacity = feito > 0 && feito < r.height ? "1" : "0"
  for (const ponto of pontos) {
    const marco = ponto.closest("a")
    if (marco) marco.dataset.aceso = String(centro(ponto) - r.top <= feito + 1)
  }
}

function useFio() {
  const trilho = useRef<HTMLSpanElement>(null)
  const ponta = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const area = areaDeRolagem()
    const [fio, luz] = [trilho.current, ponta.current]
    if (!area || !fio || !luz) return
    const pontos = [
      ...(fio.parentElement?.querySelectorAll("[data-ponto]") ?? []),
    ]
    const vivo = !matchMedia(PARADO).matches && !maquinaLeve()
    let quadro = 0
    const medir = () => {
      quadro = 0
      ajustar({ fio, luz, pontos })
      if (vivo) acompanhar({ fio, luz, pontos })
    }
    const pedir = () => {
      quadro ||= requestAnimationFrame(medir)
    }
    // A altura das linhas muda com a fonte e a largura: mede de novo.
    const tamanho = new ResizeObserver(pedir)
    if (fio.parentElement) tamanho.observe(fio.parentElement)
    if (vivo) area.addEventListener("scroll", pedir, { passive: true })
    return () => {
      cancelAnimationFrame(quadro)
      tamanho.disconnect()
      area.removeEventListener("scroll", pedir)
    }
  }, [])
  return { ponta, trilho }
}

/** A foto (ou o vídeo mudo) que se abre ao lado no hover e no foco. */
function Previa({
  caso,
  filme,
}: {
  caso: CasoCartao
  filme: RefObject<HTMLVideoElement | null>
}) {
  if (!caso.foto && !caso.video)
    return <span className="hidden w-48 lg:block" />
  // A vaga segura a largura; a prévia flutua nela sem mexer na altura.
  return (
    <span
      aria-hidden
      className="relative hidden w-48 shrink-0 self-stretch lg:block"
    >
      <span className="absolute inset-x-0 top-1/2 aspect-8/5 -translate-y-1/2 overflow-hidden rounded-lg bg-card transition-[clip-path] duration-700 ease-out-expo [clip-path:inset(0_100%_0_0_round_0.5rem)] group-hover:[clip-path:inset(0_0_0_0_round_0.5rem)] group-focus-visible:[clip-path:inset(0_0_0_0_round_0.5rem)] motion-reduce:transition-none">
        {caso.foto ? (
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="12rem"
            className="scale-110 object-cover object-left-top transition-transform duration-1000 ease-out-expo group-hover:scale-100 group-focus-visible:scale-100 motion-reduce:transition-none"
          />
        ) : null}
        {caso.video ? (
          <video
            ref={filme}
            src={caso.video}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 size-full object-cover"
          />
        ) : null}
      </span>
    </span>
  )
}

/** O número principal do caso, em Anton, que acende com o marco. */
function Metrica({ metrica }: { metrica?: CasoCartao["metricas"][number] }) {
  if (!metrica) return <span className="hidden w-52 lg:block" />
  return (
    <span className="flex shrink-0 items-baseline gap-3 lg:w-52 lg:flex-col lg:items-end lg:gap-1 lg:text-right">
      <span className="font-numeros text-3xl leading-none whitespace-nowrap text-foreground transition-colors duration-700 group-data-[aceso=false]:text-muted-foreground/30 md:text-5xl">
        {metrica.valor}
      </span>
      <span className="text-xs text-pretty text-muted-foreground">
        {metrica.rotulo}
      </span>
    </span>
  )
}

/** Data, título e uma linha de resumo; o ponto do fio mora aqui. */
function Texto({ caso, ler }: { caso: CasoCartao; ler: string }) {
  return (
    <span className="relative flex min-w-0 flex-1 flex-col gap-2">
      {/* O ponto, centrado no fio (que fica a 6px da borda do marco). */}
      <span
        data-ponto
        aria-hidden
        className="absolute top-2 -left-8.5 size-2.5 -translate-1/2 rounded-full bg-vinho-claro transition-[background-color,box-shadow] duration-500 group-data-[aceso=false]:bg-muted-foreground/30 group-data-[aceso=true]:luz-vinho-fraca md:-left-12.5"
      />
      <span className="flex items-baseline justify-between gap-4 font-mono text-xs text-muted-foreground">
        <span>
          <span className="text-vinho-claro transition-colors duration-500 group-data-[aceso=false]:text-muted-foreground/40">
            ❯
          </span>{" "}
          {caso.data}
        </span>
        <span className="hidden text-vinho-claro opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 md:inline">
          {ler} →
        </span>
      </span>
      <span className="text-xl font-semibold tracking-tight text-balance md:text-2xl">
        {caso.titulo}
      </span>
      <span className="line-clamp-2 text-sm text-muted-foreground lg:truncate">
        {caso.resumo}
      </span>
    </span>
  )
}

/** Um marco: o caso inteiro é o link. */
function Marco({ caso, ler }: { caso: CasoCartao; ler: string }) {
  const filme = useRef<HTMLVideoElement>(null)
  const tocar = () => {
    // O navegador pode recusar o play (economia de dados): fica a foto.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    filme.current?.pause()
  }
  return (
    <li>
      <Link
        href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
        onPointerEnter={tocar}
        onPointerLeave={parar}
        onFocus={tocar}
        onBlur={parar}
        className="group flex flex-col gap-4 rounded-lg py-7 pl-10 md:pl-14 lg:flex-row lg:items-center lg:gap-10"
      >
        <Texto caso={caso} ler={ler} />
        <Previa caso={caso} filme={filme} />
        <Metrica metrica={caso.metricas[0]} />
      </Link>
    </li>
  )
}

export function Casos2({ projeto, rotulos }: PropsMock) {
  const { ponta, trilho } = useFio()
  if (projeto.casos.length === 0) return null
  return (
    <section className="flex flex-col gap-6 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <div className="relative">
        <span
          ref={trilho}
          aria-hidden
          className="absolute inset-y-9 left-1.5 w-px bg-border"
        >
          <span className="absolute inset-0 origin-top bg-linear-to-b from-vinho to-vinho-claro" />
        </span>
        <span
          ref={ponta}
          aria-hidden
          className="pointer-events-none absolute top-9 left-1.5 size-1.5 -translate-1/2 rounded-full bg-vinho-claro opacity-0 luz-vinho transition-opacity duration-300"
        />
        <ol className="flex flex-col">
          {projeto.casos.map((caso) => (
            <Marco key={caso.slug} caso={caso} ler={rotulos.ler} />
          ))}
        </ol>
      </div>
    </section>
  )
}
