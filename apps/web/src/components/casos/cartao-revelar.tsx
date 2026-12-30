"use client"

import Image from "next/image"
import { useRef } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/** Toca o vídeo com o mouse (ou o foco) no cartão; ao sair, volta ao início. */
export function useVideoNoHover() {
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

/** O painel de vidro: o título; no hover, cresce com o resumo e o convite. */
function Painel({
  ler,
  resumo,
  titulo,
}: {
  ler: string
  resumo: string
  titulo: string
}) {
  return (
    <span className="relative m-3 flex flex-col gap-2 rounded-xl bg-void/55 p-5 backdrop-blur-xl">
      <span className="text-xl font-semibold tracking-tight text-balance">
        {titulo}
      </span>
      <span className="grid linhas-fechadas transition-all duration-500 group-hover:linhas-abertas group-focus-visible:linhas-abertas">
        <span className="flex flex-col gap-3 overflow-hidden text-sm text-pretty text-foreground/75">
          {resumo}
          <span className="font-mono text-xs text-vinho-claro">{ler} →</span>
        </span>
      </span>
    </span>
  )
}

/**
 * Cartão do caso, escolhido pelo Rodrigo em 29/11 (o "revelar"): uma foto
 * parada ocupando o cartão e o título num painel de vidro. No hover, o
 * vídeo do caso (se houver) começa a rodar por cima da foto, e o painel
 * cresce com o resumo e o "Ler o caso". Sem hover (celular), fica a foto.
 */
export function CartaoRevelar({
  foto,
  ler,
  resumo,
  slug,
  titulo,
  video,
}: {
  foto?: string
  ler: string
  resumo: string
  slug: string
  titulo: string
  video?: string
}) {
  const { filme, parar, tocar } = useVideoNoHover()

  return (
    <Link
      href={{ params: { slug }, pathname: "/casos/[slug]" }}
      onPointerEnter={tocar}
      onPointerLeave={parar}
      onFocus={tocar}
      onBlur={parar}
      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl bg-card"
    >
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
          sizes="(min-width: 1024px) 26rem, (min-width: 768px) 50vw, 100vw"
          className={cn(
            "object-cover object-top troca-foto",
            // Com vídeo, a foto sai no hover e deixa o vídeo à mostra.
            video ? "group-hover:opacity-0" : "group-hover:scale-105",
          )}
        />
      ) : null}
      <Painel ler={ler} resumo={resumo} titulo={titulo} />
    </Link>
  )
}
