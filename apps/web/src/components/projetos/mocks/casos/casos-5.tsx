"use client"

import { useInView } from "motion/react"
import Image from "next/image"
import { useEffect, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"

import { type PropsMock, Numero, ROTULO } from "../partes"

/*
 * Casos 5, "um em destaque" (30/12): o primeiro caso do projeto vem grande,
 * na mesma moldura da mídia, com o vídeo tocando mudo enquanto está na tela
 * (ou a foto), o título grande, o resumo e dois números em Anton. Os outros
 * viram um índice numerado só de texto, compacto (número, título e data),
 * com o laser correndo sob a linha no hover. Com um caso, fica só o
 * destaque. Sem movimento ou em máquina fraca, o vídeo não toca: fica a foto.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

const doisDigitos = (n: number) => String(n).padStart(2, "0")

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** O laser vinho que corre sob a linha no hover ou no foco. */
function Fio() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
    />
  )
}

/** Toca o vídeo mudo enquanto ele está na tela; fora dela, pausa. */
function useVideoNaTela() {
  const filme = useRef<HTMLVideoElement>(null)
  const naTela = useInView(filme, { amount: 0.4 })
  useEffect(() => {
    const el = filme.current
    if (!el) return
    if (!naTela || matchMedia(PARADO).matches || maquinaLeve()) {
      el.pause()
      return
    }
    // O navegador pode recusar o play (economia de dados): fica a foto.
    el.play().catch(() => {})
  }, [naTela])
  return filme
}

/**
 * A moldura da mídia com a foto do caso; o vídeo fica por cima e, enquanto
 * não carrega, é transparente: a foto aparece até o primeiro quadro.
 */
function Moldura({ caso, capa }: { capa?: string; caso: CasoCartao }) {
  const filme = useVideoNaTela()
  const foto = caso.foto ?? capa
  return (
    <span className="relative block rounded-3xl border border-border bg-card p-1.5 md:p-2 lg:col-span-5">
      <span className="relative block aspect-4/5 overflow-hidden rounded-2xl bg-background">
        {foto ? (
          <Image
            src={foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover object-left-top transition-[scale] duration-1000 ease-out-expo group-hover:scale-105 motion-reduce:transition-none"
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
            aria-hidden
            className="absolute inset-0 size-full object-cover transition-[scale] duration-1000 ease-out-expo group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : null}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </span>
  )
}

/** Até dois números do caso, grandes, em Anton. */
function Metricas({ metricas }: { metricas: CasoCartao["metricas"] }) {
  if (metricas.length === 0) return null
  return (
    <span className="grid grid-cols-2 gap-x-8 md:flex md:gap-x-12">
      {metricas.slice(0, 2).map((m) => (
        <span key={m.rotulo} className="flex max-w-48 flex-col gap-2">
          <Numero
            valor={m.valor}
            className="font-numeros text-5xl leading-none md:text-6xl"
          />
          <span className="text-xs text-pretty text-muted-foreground">
            {m.rotulo}
          </span>
        </span>
      ))}
    </span>
  )
}

function Destaque({
  capa,
  caso,
  ler,
}: {
  capa?: string
  caso: CasoCartao
  ler: string
}) {
  return (
    <Link
      href={linkCaso(caso.slug)}
      className="group grid gap-8 lg:col-span-full lg:grid-cols-subgrid lg:items-center"
    >
      <Moldura caso={caso} capa={capa} />
      <span className="flex flex-col gap-6 lg:col-span-7">
        <span className="font-mono text-xs text-muted-foreground">
          <span className="text-vinho-claro">01</span> · {caso.data}
        </span>
        <span className="text-4xl font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl">
          {caso.titulo}
        </span>
        <span className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          {caso.resumo}
        </span>
        <Metricas metricas={caso.metricas} />
        <span className="font-mono text-xs text-vinho-claro">
          {ler}{" "}
          <span
            aria-hidden
            className="inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5"
          >
            →
          </span>
        </span>
      </span>
    </Link>
  )
}

/** Os outros casos: número, título e data, uma linha cada. */
function Indice({ casos }: { casos: CasoCartao[] }) {
  if (casos.length === 0) return null
  return (
    <ol className="border-t border-border lg:col-span-7 lg:col-start-6">
      {casos.map((caso, i) => (
        <li key={caso.slug} className="border-b border-border">
          <Link
            href={linkCaso(caso.slug)}
            className="group relative flex items-baseline gap-5 py-4"
          >
            <span className="font-mono text-xs text-muted-foreground tabular-nums transition-colors duration-300 group-hover:text-vinho-claro group-focus-visible:text-vinho-claro">
              {doisDigitos(i + 2)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
              <span className="text-base text-foreground/80 transition-colors duration-300 group-hover:text-foreground group-focus-visible:text-foreground md:text-lg">
                {caso.titulo}
              </span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">
                {caso.data}
              </span>
            </span>
            <Fio />
          </Link>
        </li>
      ))}
    </ol>
  )
}

export function Casos5({ projeto, rotulos }: PropsMock) {
  const [primeiro, ...resto] = projeto.casos
  if (!primeiro) return null
  return (
    <section className="flex flex-col gap-10 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <div className="flex flex-col gap-16 lg:grid lg:grid-cols-12 lg:gap-x-12">
        <Destaque capa={projeto.capa} caso={primeiro} ler={rotulos.ler} />
        <Indice casos={resto} />
      </div>
    </section>
  )
}
