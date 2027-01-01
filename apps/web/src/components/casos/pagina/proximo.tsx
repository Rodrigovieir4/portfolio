"use client"

import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { type RefObject, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { useCalmo } from "./calmo"
import { type PropsCaso } from "./partes"
import { linkCaso, SetaMacica } from "./proximo-partes"

/*
 * O fim da página, "vitrine" (escolhida em 01/01), com o caso anterior à
 * esquerda e o próximo à direita (pedido, 01/01; o "Todos os casos" e a posição
 * do pé saíram). Cada metade tem a tela do caso numa moldura, que se abre do
 * meio para as bordas quando entra na tela, e embaixo o projeto e a data e o
 * título com a seta maciça (apontando para trás no anterior). O rótulo ("Caso
 * anterior", "Próximo caso") aparece dentro da tela no hover. No hover, a tela
 * aproxima devagar (ou o vídeo do caso roda, se houver), a seta deita e a
 * moldura acende com o laser. No primeiro e no último caso, o vizinho que
 * existe ocupa a largura toda, com o texto ao lado da tela. Sem movimento, a
 * moldura já vem aberta; em máquina fraca, sem vídeo.
 */

/** Toca o vídeo no hover (ou no foco); ao sair, volta ao começo. */
function useVideo() {
  const filme = useRef<HTMLVideoElement>(null)
  const tocar = () => {
    // O navegador pode recusar o play (economia de dados): fica a foto.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    const atual = filme.current
    if (!atual) return
    atual.pause()
    atual.currentTime = 0
  }
  return { filme, parar, tocar }
}

type Lado = "anterior" | "proximo"

/**
 * "Caso anterior" ou "Próximo caso" dentro da tela (pedido, 01/01): no
 * computador, sobe e aparece no hover ou no foco, sobre um degradê escuro
 * no pé da tela, no canto do lado do caso; no celular, sem hover, fica à
 * vista.
 */
function RotuloNaTela({ lado, rotulo }: { lado: Lado; rotulo: string }) {
  return (
    <span
      className={cn(
        "absolute inset-x-0 bottom-0 flex bg-linear-to-t from-void/85 via-void/40 to-transparent p-5 pt-16 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none md:translate-y-2 md:opacity-0",
        lado === "proximo" && "justify-end",
      )}
    >
      <span className="font-mono text-xs tracking-widest text-foreground uppercase">
        {rotulo}
      </span>
    </span>
  )
}

/** A moldura com a tela do caso (e o vídeo por cima, no hover). */
function Moldura(props: {
  alvo: CasoCartao
  comVideo: boolean
  filme: RefObject<HTMLVideoElement | null>
  lado: Lado
  rotulo: string
}) {
  const { alvo, comVideo, filme, lado, rotulo } = props
  const parado = useReducedMotion()
  return (
    <motion.span
      aria-hidden
      initial={
        parado ? false : { clipPath: "inset(10% 10% 10% 10% round 1.5rem)" }
      }
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 1.5rem)" }}
      viewport={{ margin: "-10% 0px", once: true }}
      transition={{ duration: 1.2, ease: "circOut" }}
      className="relative block aspect-16/10 w-full rounded-3xl border border-border bg-card p-1.5"
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        {alvo.foto ? (
          <Image
            src={alvo.foto}
            alt=""
            fill
            sizes="(min-width: 768px) 36rem, 100vw"
            className="scale-105 object-cover object-left-top transition-[scale] duration-1000 ease-out-expo group-hover:scale-100 motion-reduce:transition-none"
          />
        ) : null}
        {comVideo ? (
          <video
            ref={filme}
            src={alvo.video}
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        ) : null}
        <RotuloNaTela lado={lado} rotulo={rotulo} />
      </span>
      <span className="pointer-events-none absolute inset-0 borda-laser rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
    </motion.span>
  )
}

/**
 * Projeto e data e o título, com a seta do lado para onde vai. O rótulo
 * mora dentro da tela; aqui fica só para o leitor de tela.
 */
function Texto(props: { alvo: CasoCartao; lado: Lado; rotulo: string }) {
  const { alvo, lado, rotulo } = props
  const seta = (
    <span className="inline-block align-middle">
      <SetaMacica
        className={cn(lado === "anterior" && "-scale-x-100 rotate-45")}
      />
    </span>
  )
  return (
    <span className="flex flex-col gap-3">
      <span className="sr-only">{rotulo}</span>
      <span className="font-mono text-xs text-vinho-claro">
        ❯ {alvo.projeto} · {alvo.data}
      </span>
      <span className="text-3xl font-semibold tracking-tight text-balance md:text-4xl xl:text-5xl">
        {lado === "anterior" ? <>{seta} </> : null}
        {alvo.titulo}
        {lado === "proximo" ? <> {seta}</> : null}
      </span>
    </span>
  )
}

/**
 * Uma metade: a tela na moldura e o texto embaixo; o próximo alinha à
 * direita. Sozinha (primeiro ou último caso), ocupa a largura toda, com o
 * texto à esquerda da tela.
 */
function Vitrine(props: {
  alvo: CasoCartao
  lado: Lado
  rotulo: string
  sozinha: boolean
}) {
  const { alvo, lado, rotulo, sozinha } = props
  const { filme, parar, tocar } = useVideo()
  const calmo = useCalmo()
  const comVideo = Boolean(alvo.video) && !calmo
  return (
    <Link
      href={linkCaso(alvo.slug)}
      onPointerEnter={comVideo ? tocar : undefined}
      onPointerLeave={comVideo ? parar : undefined}
      onFocus={comVideo ? tocar : undefined}
      onBlur={comVideo ? parar : undefined}
      className={cn(
        "group flex flex-col gap-6",
        sozinha
          ? "md:col-span-2 md:grid md:grid-cols-2 md:items-end md:gap-12"
          : lado === "proximo" && "md:items-end md:text-right",
      )}
    >
      <Moldura
        alvo={alvo}
        comVideo={comVideo}
        filme={filme}
        lado={lado}
        rotulo={rotulo}
      />
      <span className={cn(sozinha && "md:order-first md:pb-2")}>
        <Texto alvo={alvo} lado={lado} rotulo={rotulo} />
      </span>
    </Link>
  )
}

export function Proximo({ caso, rotulos }: PropsCaso) {
  const { anterior, proximo } = caso.vizinhos
  if (!anterior && !proximo) return null
  return (
    <section className="grid gap-16 border-t border-border pt-10 md:grid-cols-2 md:gap-12">
      {anterior ? (
        <Vitrine
          alvo={anterior}
          lado="anterior"
          rotulo={rotulos.anterior}
          sozinha={!proximo}
        />
      ) : null}
      {proximo ? (
        <Vitrine
          alvo={proximo}
          lado="proximo"
          rotulo={rotulos.proximo}
          sozinha={!anterior}
        />
      ) : null}
    </section>
  )
}
