"use client"

import Image from "next/image"
import { useRef, useState, useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { cn } from "@/lib/utils"

const nadaMuda = () => () => {}

/**
 * Vídeo só com mouse, movimento permitido e máquina que aguenta: sem hover
 * (toque) ou sem essas condições, fica a arte parada.
 */
function useVideoPermitido() {
  return useSyncExternalStore(
    nadaMuda,
    () =>
      !maquinaLeve() &&
      matchMedia("(pointer: fine)").matches &&
      matchMedia("(prefers-reduced-motion: no-preference)").matches,
    () => false,
  )
}

/** Toca o vídeo com o mouse na arte; ao sair, para e volta ao início. */
function useTocar() {
  const filme = useRef<HTMLVideoElement>(null)
  const [pronto, setPronto] = useState(false)
  const [tocando, setTocando] = useState(false)
  const tocar = () => {
    setTocando(true)
    // O navegador pode recusar o play (economia de dados): fica a arte.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    setTocando(false)
    const atual = filme.current
    if (!atual) return
    atual.pause()
    atual.currentTime = 0
  }
  return { filme, parar, pronto, setPronto, tocando, tocar }
}

/** Projeto ainda sem arte: o aviso no lugar dela. */
function SemArte({ className, texto }: { className?: string; texto: string }) {
  return (
    <span
      className={cn(
        "flex aspect-video items-center justify-center rounded-xl border border-border fundo-pontos font-mono text-xs text-muted-foreground",
        className,
      )}
    >
      {texto}
    </span>
  )
}

/**
 * A arte do projeto, desenhada com a cara dele; com o mouse em cima, o vídeo
 * de apresentação roda por cima, sem som. Usada na lista de projetos e na
 * vitrine do início.
 */
export function BannerProjeto({
  capa,
  className,
  emBreve,
  sizes,
  video,
}: {
  capa?: string
  className?: string
  emBreve: string
  sizes: string
  video?: string
}) {
  const permitido = useVideoPermitido()
  const { filme, parar, pronto, setPronto, tocando, tocar } = useTocar()
  const comVideo = permitido && video

  if (!capa) return <SemArte className={className} texto={emBreve} />
  return (
    <span
      className={cn(
        "relative block aspect-video overflow-hidden rounded-xl border border-border",
        className,
      )}
      onPointerEnter={comVideo ? tocar : undefined}
      onPointerLeave={comVideo ? parar : undefined}
    >
      <Image
        src={capa}
        alt=""
        fill
        sizes={sizes}
        // A arte já sai otimizada em 3200 px; recomprimir borra o pixel art.
        unoptimized
        className="object-cover object-top"
      />
      {comVideo ? (
        <video
          ref={filme}
          src={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          onPlaying={() => setPronto(true)}
          onPause={() => setPronto(false)}
          className={cn(
            "absolute inset-0 size-full object-cover object-top transition-opacity duration-500",
            tocando && pronto ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </span>
  )
}
