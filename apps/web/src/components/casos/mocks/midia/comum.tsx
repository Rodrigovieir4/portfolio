"use client"

import Image from "next/image"
import { type ReactNode, useEffect, useRef } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { cn } from "@/lib/utils"

import type { CasoMock } from "../partes"

/*
 * Peças que as mídias dos mocks dividem: a lista de telas, a altura que
 * sobra na primeira tela, o vídeo do caso e a tela que amplia.
 */

/** A mídia no desktop nunca fica menor nem maior que isso, em px. */
const MINIMO = 240
const MAXIMO = 720

/** Respiro entre a mídia e a dobra, em px. */
const FOLGA = 28

/** A altura da mídia no desktop; antes de medir, uma estimativa pela tela. */
export const ALTURA = "lg:h-[var(--livre,calc(100svh-28rem))]"

export const PARADO = "(prefers-reduced-motion: reduce)"

export const SAIDA = [0.16, 1, 0.3, 1] as const

/** As telas do caso: a dele primeiro, depois as do projeto, sem repetir. */
export function telasDoCaso(caso: CasoMock): string[] {
  const todas = [caso.foto, ...caso.projeto.fotos]
  return [...new Set(todas.filter((foto): foto is string => Boolean(foto)))]
}

/** Distância do elemento ao começo da página (ignora rolagem e transform). */
function distanciaDoTopo(elemento: HTMLElement) {
  let total = 0
  for (
    let no: HTMLElement | null = elemento;
    no;
    no = no.offsetParent as HTMLElement | null
  )
    total += no.offsetTop
  return total
}

/**
 * Escreve em `--livre` (px) quanto da primeira tela sobra do começo do
 * elemento até a dobra: com qualquer um dos topos, topo e mídia cabem
 * juntos sem rolar. Mede de novo quando o topo muda de altura (fonte que
 * chega, troca de variante) e quando a janela muda.
 */
export function useLivre<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    const elemento = ref.current
    if (!elemento) return
    const medir = () => {
      const livre = innerHeight - distanciaDoTopo(elemento) - FOLGA
      const altura = Math.min(MAXIMO, Math.max(MINIMO, livre))
      elemento.style.setProperty("--livre", `${altura}px`)
    }
    medir()
    const vigia = new ResizeObserver(medir)
    if (elemento.parentElement) vigia.observe(elemento.parentElement)
    addEventListener("resize", medir)
    return () => {
      vigia.disconnect()
      removeEventListener("resize", medir)
    }
  }, [])
  return ref
}

/**
 * O vídeo do caso (sem som): roda sozinho, em laço; com movimento reduzido
 * ou em máquina fraca, espera o play. O `#t` mostra um quadro antes de
 * carregar, para não precisar de pôster.
 */
export function VideoCaso({
  className,
  video,
}: {
  className?: string
  video: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia(PARADO).matches || maquinaLeve()) return
    el.play().catch(() => undefined)
  }, [])
  return (
    <video
      ref={ref}
      src={`${video}#t=0.1`}
      muted
      loop
      playsInline
      controls
      preload="metadata"
      className={cn("block size-full bg-card object-cover", className)}
    />
  )
}

/** O laser do Jogar dando a volta na borda, no hover ou no foco do grupo. */
export function Laser({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 borda-laser rounded-2xl p-0.5 opacity-0 drop-shadow-sm drop-shadow-vinho-claro/60 transition-opacity duration-500 group-hover/tela:opacity-100 group-focus-visible/tela:opacity-100",
        className,
      )}
    />
  )
}

/** Uma tela que amplia no clique; aproxima de leve e acende no hover. */
export function Tela({
  aoAbrir,
  children,
  className,
  foto,
  rotulo,
  sizes,
}: {
  aoAbrir: () => void
  children?: ReactNode
  className?: string
  foto: string
  rotulo: string
  sizes: string
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={aoAbrir}
      className={cn(
        "group/tela relative block overflow-hidden rounded-2xl bg-card",
        className,
      )}
    >
      <Image
        src={foto}
        alt=""
        fill
        sizes={sizes}
        className="object-cover object-left-top transition-transform duration-700 ease-out-expo group-hover/tela:scale-105 motion-reduce:transition-none"
      />
      {children}
      <Laser />
    </button>
  )
}
