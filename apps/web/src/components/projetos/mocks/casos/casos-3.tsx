"use client"

import Image from "next/image"
import { type RefObject, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * Casos 3, "capa + lista" (30/12): o primeiro caso como capa de revista (a
 * foto grande, a data, o título, o resumo, os números e o "ler") e os
 * outros numa lista estreita ao lado, cada um com uma miniatura em preto e
 * branco que ganha cor no hover, a data e o título. Com dois casos ou
 * menos, a capa deita (foto e texto lado a lado) e o que sobra vai embaixo.
 */

type Metricas = CasoCartao["metricas"]

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Toca o vídeo do caso (se houver) com o mouse ou o foco na capa. */
function useFilme() {
  const filme = useRef<HTMLVideoElement>(null)
  const tocar = () => {
    // O navegador pode recusar o play (economia de dados): fica a foto.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    if (!filme.current) return
    filme.current.pause()
    filme.current.currentTime = 0
  }
  return { filme, parar, tocar }
}

/**
 * A foto da capa inteira, sem corte, por cima de uma cópia borrada que
 * preenche o resto (tela de celular em pé fica no meio). Com vídeo, a
 * foto sai no hover e o vídeo aparece; o laser acende na borda.
 */
function Foto({
  caso,
  filme,
}: {
  caso: CasoCartao
  filme: RefObject<HTMLVideoElement | null>
}) {
  const { foto, video } = caso
  return (
    <span className="relative block aspect-16/10 overflow-hidden rounded-2xl bg-card">
      {foto ? (
        <Image
          src={foto}
          alt=""
          fill
          sizes="96px"
          className="scale-125 object-cover opacity-50 blur-2xl"
        />
      ) : null}
      {video ? (
        <video
          ref={filme}
          src={video}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      {foto ? (
        <Image
          src={foto}
          alt=""
          fill
          sizes="(min-width: 1024px) 48rem, 100vw"
          className={cn(
            "object-contain troca-foto",
            video ? "group-hover:opacity-0" : "group-hover:scale-103",
          )}
        />
      ) : null}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </span>
  )
}

/** Os dois primeiros números do caso, em Anton, como no "Em números". */
function Numeros({ metricas }: { metricas: Metricas }) {
  if (metricas.length === 0) return null
  return (
    <span className="grid grid-cols-2 gap-8">
      {metricas.slice(0, 2).map((m) => (
        <span key={m.rotulo} className="flex flex-col gap-2">
          <span className="font-numeros text-5xl leading-none">{m.valor}</span>
          <span className="font-mono text-xs text-pretty text-muted-foreground">
            {m.rotulo}
          </span>
        </span>
      ))}
    </span>
  )
}

/** "Ler o caso →", com o laser correndo embaixo no hover. */
function Ler({ ler }: { ler: string }) {
  return (
    <span className="relative flex w-fit items-center gap-2 pb-1.5 font-mono text-xs text-vinho-claro">
      {ler}
      <span
        aria-hidden
        className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1.5"
      >
        →
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </span>
  )
}

/** A capa: foto em cima (ou ao lado, deitada) e o texto do caso. */
function Capa({
  caso,
  deitada,
  ler,
}: {
  caso: CasoCartao
  deitada: boolean
  ler: string
}) {
  const { filme, parar, tocar } = useFilme()
  return (
    <Link
      data-linha
      href={linkCaso(caso.slug)}
      onPointerEnter={tocar}
      onPointerLeave={parar}
      onFocus={tocar}
      onBlur={parar}
      className={cn(
        "group flex flex-col gap-8",
        deitada && "lg:grid lg:grid-cols-12 lg:items-end lg:gap-12",
      )}
    >
      <span className={cn(deitada && "lg:col-span-7")}>
        <Foto caso={caso} filme={filme} />
      </span>
      <span className={cn("flex flex-col gap-5", deitada && "lg:col-span-5")}>
        <span className="font-mono text-xs text-vinho-claro">
          ❯ 01 · {caso.data}
        </span>
        <span className="text-4xl font-semibold tracking-tight text-balance md:text-5xl">
          {caso.titulo}
        </span>
        <span className="max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
          {caso.resumo}
        </span>
        <span className="mt-2 flex flex-col gap-8">
          <Numeros metricas={caso.metricas} />
          <Ler ler={ler} />
        </span>
      </span>
    </Link>
  )
}

/** Um caso da lista: miniatura, número e data, título e a seta. */
function Item({ caso, numero }: { caso: CasoCartao; numero: string }) {
  return (
    <Link
      data-linha
      href={linkCaso(caso.slug)}
      className="group/item relative flex items-center gap-5 py-4"
    >
      <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10">
        {caso.foto ? (
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="64px"
            className="object-cover object-left-top transition duration-700 ease-out-expo group-hover/item:scale-110 group-hover/item:opacity-100 group-hover/item:grayscale-0 group-focus-visible/item:opacity-100 group-focus-visible/item:grayscale-0 pointer-fine:opacity-60 pointer-fine:grayscale"
          />
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="font-mono text-xs text-muted-foreground">
          <span className="text-vinho-claro">{numero}</span> · {caso.data}
        </span>
        <span className="text-lg leading-snug font-medium tracking-tight text-balance">
          {caso.titulo}
        </span>
      </span>
      <span
        aria-hidden
        className="pr-1 text-muted-foreground transition duration-500 ease-out-expo group-hover/item:translate-x-1 group-hover/item:text-vinho-claro"
      >
        →
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover/item:scale-x-100 group-focus-visible/item:scale-x-100"
      />
    </Link>
  )
}

/** Os outros casos, numa lista de fios (o número continua o da capa). */
function Lista({
  casos,
  className,
}: {
  casos: CasoCartao[]
  className?: string
}) {
  return (
    <ul className={cn("border-b border-border", className)}>
      {casos.map((caso, i) => (
        <li key={caso.slug} className="border-t border-border">
          <Surgir atraso={i * 0.05}>
            <Item caso={caso} numero={doisDigitos(i + 2)} />
          </Surgir>
        </li>
      ))}
    </ul>
  )
}

export function Casos3({ projeto, rotulos }: PropsMock) {
  const [capa, ...resto] = projeto.casos
  if (!capa) return null
  // Com dois ou mais na lista, ela cabe ao lado da capa; senão, embaixo.
  const lado = resto.length >= 2
  return (
    <section
      data-mock-casos
      className="flex flex-col gap-10 border-t border-border pt-10"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {doisDigitos(projeto.casos.length)}
        </span>
      </h2>
      <div className={cn("grid gap-x-12 gap-y-12", lado && "lg:grid-cols-12")}>
        <Surgir className={cn(lado && "lg:col-span-7")}>
          <Capa caso={capa} deitada={!lado} ler={rotulos.ler} />
        </Surgir>
        {resto.length > 0 ? (
          <Lista casos={resto} className={cn(lado && "lg:col-span-5")} />
        ) : null}
      </div>
    </section>
  )
}
