"use client"

import Image from "next/image"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

export interface ItemProjeto {
  capa?: string
  casos: string
  metricas: { rotulo: string; valor: string }[]
  nome: string
  resumo: string
  slug: string
  stack: string
  video?: string
}

interface Rotulos {
  emBreve: string
  ver: string
}

const nadaMuda = () => () => {}

/**
 * Vídeo só com mouse, movimento permitido e máquina que aguenta: sem hover
 * (toque) ou sem essas condições, fica o banner parado.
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

/** Toca o preview com o mouse no banner; ao sair, para e volta ao início. */
function useTocar() {
  const filme = useRef<HTMLVideoElement>(null)
  const [pronto, setPronto] = useState(false)
  const [tocando, setTocando] = useState(false)
  const tocar = () => {
    setTocando(true)
    // O navegador pode recusar o play (economia de dados): fica o banner.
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

/**
 * O banner do projeto, desenhado com a cara dele; com o mouse em cima, o
 * preview do projeto roda por cima.
 */
function Banner({
  capa,
  emBreve,
  video,
}: {
  capa?: string
  emBreve: string
  video?: string
}) {
  const { filme, parar, pronto, setPronto, tocando, tocar } = useTocar()

  if (!capa) {
    return (
      <span className="flex aspect-video items-center justify-center rounded-xl border border-border fundo-pontos font-mono text-xs text-muted-foreground">
        {emBreve}
      </span>
    )
  }
  return (
    <span
      className="relative block aspect-video overflow-hidden rounded-xl border border-border"
      onPointerEnter={video ? tocar : undefined}
      onPointerLeave={video ? parar : undefined}
    >
      <Image
        src={capa}
        alt=""
        fill
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-cover object-top"
      />
      {video ? (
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

/** O que a linha aberta mostra: banner, resumo, números e o link. */
function Detalhe({
  item,
  rotulos,
  video,
}: {
  item: ItemProjeto
  rotulos: Rotulos
  video: boolean
}) {
  return (
    <span className="grid gap-6 pb-8 md:grid-cols-12 md:gap-10 md:pl-16">
      <span className="md:col-span-5">
        <Banner
          capa={item.capa}
          emBreve={rotulos.emBreve}
          video={video ? item.video : undefined}
        />
      </span>
      <span className="flex flex-col gap-5 md:col-span-7 md:py-1">
        <span className="text-pretty text-muted-foreground">{item.resumo}</span>
        <span className="grid max-w-md grid-cols-2 gap-4 border-t border-border pt-4">
          {item.metricas.slice(0, 2).map((m) => (
            <span key={m.rotulo}>
              <span className="block font-numeros text-4xl">{m.valor}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </span>
            </span>
          ))}
        </span>
        <span className="mt-auto flex items-center justify-between font-mono text-xs">
          <span className="text-muted-foreground">{item.casos}</span>
          <span className="text-vinho-claro">{rotulos.ver} →</span>
        </span>
      </span>
    </span>
  )
}

/** Número e nome alinhados no centro, e a stack na ponta direita. */
function Titulo({
  aberta,
  indice,
  item,
}: {
  aberta: boolean
  indice: number
  item: ItemProjeto
}) {
  return (
    <span className="flex items-center gap-6 py-6">
      <span className="w-10 shrink-0 font-mono text-sm text-vinho-claro">
        {String(indice + 1).padStart(2, "0")}
      </span>
      <span
        className={cn(
          "text-4xl font-semibold tracking-tight transition-colors md:text-6xl",
          aberta && "text-vinho-claro",
        )}
      >
        {item.nome}
      </span>
      <span className="ml-auto hidden font-mono text-xs text-muted-foreground md:block">
        {item.stack}
      </span>
    </span>
  )
}

/** Uma linha: número e nome alinhados; aberta, mostra o detalhe embaixo. */
function Linha({
  aberta,
  abrir,
  indice,
  item,
  rotulos,
  video,
}: {
  aberta: boolean
  abrir: () => void
  indice: number
  item: ItemProjeto
  rotulos: Rotulos
  video: boolean
}) {
  return (
    <Link
      href={{ params: { slug: item.slug }, pathname: "/projetos/[slug]" }}
      aria-expanded={aberta}
      onFocus={(e) => {
        // Só o foco do teclado abre; o do toque deixaria o clique navegar.
        if (e.currentTarget.matches(":focus-visible")) abrir()
      }}
      onClick={(e) => {
        // No toque, o primeiro toque só abre a linha.
        if (aberta) return
        e.preventDefault()
        abrir()
      }}
      className="block outline-none focus-visible:bg-card"
    >
      <Titulo aberta={aberta} indice={indice} item={item} />
      <span
        className={cn(
          "grid transition-all duration-500 ease-out-expo",
          aberta ? "linhas-abertas" : "linhas-fechadas",
        )}
      >
        <span className="overflow-hidden">
          <Detalhe item={item} rotulos={rotulos} video={video} />
        </span>
      </span>
    </Link>
  )
}

/**
 * Lista de projetos em acordeão (escolhida pelo Rodrigo em 01/12): uma linha
 * por projeto, a primeira já aberta. A linha aberta roda o vídeo do projeto
 * no banner. Com o mouse, a linha abre quando ele para nela; no toque, o
 * primeiro toque abre e o segundo leva à página do projeto.
 */
export function ListaProjetos({
  itens,
  rotulos,
}: {
  itens: ItemProjeto[]
  rotulos: Rotulos
}) {
  const [aberto, setAberto] = useState(0)
  const video = useVideoPermitido()
  const espera = useRef(0)
  // Abre depois de o mouse parar um instante na linha, não no caminho.
  const agendar = (i: number) => {
    clearTimeout(espera.current)
    espera.current = window.setTimeout(() => {
      setAberto(i)
    }, 120)
  }
  const cancelar = () => clearTimeout(espera.current)
  useEffect(() => () => clearTimeout(espera.current), [])

  return (
    <ol className="mt-16 border-t border-border" onPointerLeave={cancelar}>
      {itens.map((item, i) => (
        <li
          key={item.slug}
          className="border-b border-border"
          onPointerLeave={cancelar}
          onPointerMove={(e) => {
            // Só o mouse que se mexe abre a linha: a rolagem que passa a
            // linha por baixo do cursor parado não conta.
            if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY)) {
              return
            }
            if (aberto === i) return
            agendar(i)
          }}
        >
          <Linha
            aberta={aberto === i}
            abrir={() => setAberto(i)}
            indice={i}
            item={item}
            rotulos={rotulos}
            video={video}
          />
        </li>
      ))}
    </ol>
  )
}
