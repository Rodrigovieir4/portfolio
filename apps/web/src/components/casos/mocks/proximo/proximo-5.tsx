"use client"

import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { type RefObject, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"

import { type PropsMock, ROTULO } from "../partes"
import { linkCaso, Rodape, SetaMacica, useCalmo } from "./comum"

/*
 * Próximo, variante 5: "vitrine". O próximo caso em duas metades, na rima
 * dos casos da página de projeto: à esquerda, o rótulo, o projeto e a data
 * e o título grande com a seta maciça; à direita, a tela do caso numa
 * moldura, que se abre do meio para as bordas quando entra na tela. No
 * hover, a tela aproxima devagar (ou o vídeo do caso roda, se houver), a
 * seta deita e a moldura acende com o laser. Embaixo, a linha fina com
 * "Todos os casos" e a posição na lista. No celular, a moldura vem em cima.
 * Sem movimento, a moldura já vem aberta; em máquina fraca, sem vídeo.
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

/** A moldura com a tela do caso (e o vídeo por cima, no hover). */
function Moldura(props: {
  alvo: CasoCartao
  comVideo: boolean
  filme: RefObject<HTMLVideoElement | null>
}) {
  const { alvo, comVideo, filme } = props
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
      className="relative block aspect-16/10 rounded-3xl border border-border bg-card p-1.5 md:col-span-6"
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        {alvo.foto ? (
          <Image
            src={alvo.foto}
            alt=""
            fill
            sizes="(min-width: 768px) 40rem, 100vw"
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
      </span>
      <span className="pointer-events-none absolute inset-0 borda-laser rounded-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
    </motion.span>
  )
}

/** Rótulo, projeto e data e o título, com a seta na ponta. */
function Texto({ alvo, rotulo }: { alvo: CasoCartao; rotulo: string }) {
  return (
    <span className="flex flex-col gap-3 md:col-span-6 md:pb-2">
      <span className={ROTULO}>{rotulo}</span>
      <span className="font-mono text-xs text-vinho-claro">
        ❯ {alvo.projeto} · {alvo.data}
      </span>
      <span className="text-3xl font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl">
        {alvo.titulo}
        <span className="ml-3 inline-block align-middle md:ml-5">
          <SetaMacica />
        </span>
      </span>
    </span>
  )
}

export function Proximo5({ caso, rotulos }: PropsMock) {
  const { anterior, proximo } = caso.vizinhos
  const alvo = proximo ?? anterior
  const { filme, parar, tocar } = useVideo()
  const calmo = useCalmo()
  if (!alvo) return null
  const comVideo = Boolean(alvo.video) && !calmo
  return (
    <section className="flex flex-col gap-6">
      <Link
        href={linkCaso(alvo.slug)}
        onPointerEnter={comVideo ? tocar : undefined}
        onPointerLeave={comVideo ? parar : undefined}
        onFocus={comVideo ? tocar : undefined}
        onBlur={comVideo ? parar : undefined}
        className="group flex flex-col-reverse gap-8 border-t border-border pt-10 md:grid md:grid-cols-12 md:items-end md:gap-12"
      >
        <Texto
          alvo={alvo}
          rotulo={proximo ? rotulos.proximo : rotulos.anterior}
        />
        <Moldura alvo={alvo} comVideo={comVideo} filme={filme} />
      </Link>
      <Rodape caso={caso} rotulos={rotulos} />
    </section>
  )
}
