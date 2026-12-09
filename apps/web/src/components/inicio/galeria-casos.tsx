"use client"

import type { KeyboardEvent, ReactNode, RefObject } from "react"

import { Button } from "@portfolio/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@portfolio/ui/components/dialog"
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

import { Link } from "@/i18n/navigation"

import { type Efeito, EFEITOS, useEfeito, useEntrada } from "./entrada-mocks"
import { modulo, useAvancar, useFaixa, usePassagem } from "./use-faixa"

export interface CasoGaleria {
  foto: string
  projeto: string
  resumo: string
  slug: string
  stack: string
  titulo: string
}

interface Rotulos {
  anterior: string
  ler: string
  proximo: string
}

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Os mosaicos do efeito "pixel": a tela em 12, 28 e 72 px de largura. */
const MOSAICOS = [12, 28, 72] as const

/**
 * Desenha a tela do cartão, já carregada, em cada mosaico (em cima, como o
 * object-top). O navegador amplia sem suavizar (utilitário `pixelado`).
 */
function usePixelar(ref: RefObject<HTMLSpanElement | null>, ligado: boolean) {
  useEffect(() => {
    const no = ref.current
    const img = no?.querySelector("img")
    if (!ligado || !no || !img) return
    const desenhar = () => {
      for (const tela of no.querySelectorAll("canvas")) {
        const ctx = tela.getContext("2d")
        if (!ctx || !img.naturalWidth) continue
        const escala = Math.max(
          tela.width / img.naturalWidth,
          tela.height / img.naturalHeight,
        )
        const largura = img.naturalWidth * escala
        const x = (tela.width - largura) / 2
        ctx.drawImage(img, x, 0, largura, img.naturalHeight * escala)
      }
    }
    if (img.complete) desenhar()
    img.addEventListener("load", desenhar)
    return () => img.removeEventListener("load", desenhar)
  }, [ligado, ref])
}

/** A tela do projeto, com a entrada do efeito em teste. */
function Midia({ caso, efeito }: { caso: CasoGaleria; efeito: Efeito }) {
  const ref = useRef<HTMLSpanElement>(null)
  usePixelar(ref, efeito === "pixel")
  return (
    <span ref={ref} className="absolute inset-0">
      <span className={`absolute inset-0 ${EFEITOS[efeito]}`}>
        <Image
          src={caso.foto}
          alt=""
          fill
          draggable={false}
          sizes="(min-width: 1024px) 26rem, 74vw"
          className="object-cover object-top"
        />
      </span>
      {efeito === "pixel"
        ? MOSAICOS.map((largura, nivel) => (
            <canvas
              key={largura}
              aria-hidden
              width={largura}
              height={largura * 1.25}
              data-pixel={nivel + 1}
              className="absolute inset-0 size-full pixelado"
            />
          ))
        : null}
      {efeito === "laser" ? (
        <span aria-hidden className="laser-entrada" />
      ) : null}
    </span>
  )
}

/** Dentro do cartão do centro: o projeto, o título e o convite a ler. */
function Legenda({
  caso,
  rotuloLer,
}: {
  caso: CasoGaleria
  rotuloLer: string
}) {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-3 flex-col gap-2 bg-linear-to-t from-background/95 via-background/60 to-transparent p-5 pt-20 opacity-0 transition duration-500 group-data-[ativo=true]:translate-y-0 group-data-[ativo=true]:opacity-100 group-data-[ativo=true]:delay-200 lg:p-6 lg:pt-24">
      <span className="font-mono text-xs tracking-widest text-vinho-claro uppercase">
        {caso.projeto}
      </span>
      <span className="line-clamp-3 text-xl font-semibold tracking-tight text-balance text-foreground lg:text-2xl">
        {caso.titulo}
      </span>
      <span className="font-mono text-xs text-foreground/70">
        {rotuloLer} →
      </span>
    </span>
  )
}

/** Um cartão da faixa: a tela do projeto e, no do centro, a legenda. */
function Cartao({
  acoes,
  caso,
}: {
  acoes: {
    ativo: boolean
    efeito: Efeito
    onClick: () => void
    onKeyDown: (evento: KeyboardEvent) => void
    refCartao: (no: HTMLElement | null) => void
    rotuloLer: string
  }
  caso: CasoGaleria
}) {
  const { ativo, efeito, onClick, onKeyDown, refCartao, rotuloLer } = acoes
  return (
    <button
      ref={refCartao}
      type="button"
      tabIndex={ativo ? 0 : -1}
      aria-label={ativo ? `${rotuloLer}: ${caso.titulo}` : caso.titulo}
      aria-current={ativo ? "true" : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      data-ativo={ativo}
      className="group absolute top-(--topo) left-1/2 -ml-[calc(var(--cartao)/2)] w-(--cartao) text-left will-change-transform outline-none select-none"
    >
      <span className="relative block aspect-4/5 overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-shadow duration-500 group-focus-visible:ring-2 group-focus-visible:ring-vinho-claro group-data-[ativo=true]:luz-vinho-fraca group-data-[ativo=true]:ring-vinho-claro/60">
        <Midia caso={caso} efeito={efeito} />
        <Legenda caso={caso} rotuloLer={rotuloLer} />
      </span>
    </button>
  )
}

/** O detalhe do caso: a tela de um lado e, do outro, o resumo e o link. */
function Detalhe({
  caso,
  estado,
}: {
  caso: CasoGaleria
  estado: {
    aberto: boolean
    numero: string
    onFechar: () => void
    rotuloLer: string
  }
}) {
  return (
    <Dialog
      open={estado.aberto}
      onOpenChange={(abrir) => !abrir && estado.onFechar()}
    >
      <DialogContent className="grid-cols-1 gap-0 overflow-hidden p-0 sm:max-w-4xl md:grid-cols-2">
        <div className="relative aspect-square md:aspect-auto">
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="(min-width: 768px) 28rem, 100vw"
            className="object-cover object-top"
          />
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
          <p className="font-mono text-xs tracking-widest text-vinho-claro uppercase">
            {estado.numero} · {caso.projeto}
          </p>
          <DialogTitle className="font-mono text-3xl leading-tight font-medium tracking-tight text-balance uppercase md:text-4xl">
            {caso.titulo}
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-pretty text-muted-foreground">
            {caso.resumo}
          </DialogDescription>
          <p className="font-mono text-xs text-muted-foreground">
            {caso.stack}
          </p>
          <Button asChild variant="vinho" size="pilula" className="self-start">
            <Link
              href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
            >
              {estado.rotuloLer} <ChevronRight />
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Luzes vinho nas bordas da faixa, à deriva devagar. */
function LuzesBorda() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 -left-40 size-72 -translate-y-1/2 animate-deriva rounded-full bg-vinho/25 blur-3xl motion-reduce:animate-none lg:size-120"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/3 -right-40 size-72 animate-deriva rounded-full bg-vinho/20 blur-3xl [animation-delay:-6s] motion-reduce:animate-none lg:size-120"
      />
    </>
  )
}

/** Contador e linha de progresso, no pé da seção. */
function Progresso({
  ativo,
  linhaRef,
  total,
}: {
  ativo: number
  linhaRef: RefObject<HTMLSpanElement | null>
  total: number
}) {
  return (
    <div className="flex items-center gap-6">
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {`${doisDigitos(ativo + 1)} / ${doisDigitos(total)}`}
      </span>
      <span aria-hidden className="relative h-px flex-1 bg-border">
        <span
          ref={linhaRef}
          className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-vinho-claro"
        />
      </span>
    </div>
  )
}

/** As setas de anterior e próximo. */
function Setas({
  ativo,
  escolher,
  rotulos,
}: {
  ativo: number
  escolher: (indice: number) => void
  rotulos: Rotulos
}) {
  return (
    <div className="flex shrink-0 gap-2">
      <Button
        variant="secondary"
        size="icon-lg"
        aria-label={rotulos.anterior}
        onClick={() => escolher(ativo - 1)}
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="secondary"
        size="icon-lg"
        aria-label={rotulos.proximo}
        onClick={() => escolher(ativo + 1)}
      >
        <ArrowRight />
      </Button>
    </div>
  )
}

/** A faixa, a passagem sozinha e o detalhe, ligados num lugar só. */
function useGaleria(total: number) {
  const passagem = usePassagem()
  const faixa = useFaixa({ onMexeu: passagem.mexer, total })
  const { ativo, cartoesRef, centrar, palcoRef } = faixa
  const ativoRef = useRef(ativo)
  useEffect(() => {
    ativoRef.current = ativo
  }, [ativo])
  useEntrada({ ativoRef, cartoesRef, palcoRef })
  const [detalhe, setDetalhe] = useState(false)

  const avancar = useCallback(() => centrar(ativo + 1), [ativo, centrar])
  useAvancar({ avancar, intervalo: passagem.passar })

  const escolher = (indice: number) => {
    passagem.mexer()
    centrar(modulo(indice, total))
  }
  const tecla = (evento: KeyboardEvent) => {
    if (evento.key === "ArrowRight") escolher(ativo + 1)
    else if (evento.key === "ArrowLeft") escolher(ativo - 1)
    else return
    evento.preventDefault()
  }
  // O foco segue o caso do centro, para as setas do teclado continuarem.
  useEffect(() => {
    if (palcoRef.current?.contains(document.activeElement))
      cartoesRef.current[ativo]?.focus({ preventScroll: true })
  }, [ativo, cartoesRef, palcoRef])

  const clicar = (indice: number) => {
    if (!faixa.arrastar.clicou()) return
    if (indice === ativo) setDetalhe(true)
    else escolher(indice)
  }

  return {
    ...faixa,
    alvoRef: passagem.alvoRef,
    clicar,
    detalhe,
    escolher,
    pausa: passagem.pausa,
    setDetalhe,
    tecla,
  }
}

/** A faixa com os cartões, que se arrasta. */
function Palco({
  casos,
  efeito,
  galeria,
  rotuloLer,
}: {
  casos: CasoGaleria[]
  galeria: ReturnType<typeof useGaleria>
  efeito: Efeito
  rotuloLer: string
}) {
  const { arrastar, ativo, cartoesRef, clicar, palcoRef, tecla } = galeria
  return (
    <div className="relative overflow-x-clip">
      <LuzesBorda />
      <div
        ref={palcoRef}
        {...arrastar.handlers}
        className="relative h-[calc(var(--cartao)*1.25+var(--topo)+1rem)] cursor-grab touch-pan-y [--cartao:min(74vw,20rem)] [--topo:2rem] active:cursor-grabbing lg:[--cartao:min(24vw,26rem)] lg:[--topo:3rem]"
      >
        {casos.map((item, indice) => (
          <Cartao
            key={item.slug}
            caso={item}
            acoes={{
              ativo: indice === ativo,
              efeito,
              onClick: () => clicar(indice),
              onKeyDown: tecla,
              refCartao: (no) => {
                cartoesRef.current[indice] = no
              },
              rotuloLer,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** Embaixo da faixa: o progresso, as setas e o detalhe. */
function Rodape({
  caso,
  galeria,
  rotulos,
  total,
}: {
  caso: CasoGaleria
  galeria: ReturnType<typeof useGaleria>
  rotulos: Rotulos
  total: number
}) {
  const { ativo, detalhe, escolher, linhaRef, setDetalhe } = galeria
  return (
    <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-8 px-4 lg:mt-16 lg:px-8">
      <div className="flex items-center gap-8">
        <div className="flex-1">
          <Progresso ativo={ativo} linhaRef={linhaRef} total={total} />
        </div>
        <Setas ativo={ativo} escolher={escolher} rotulos={rotulos} />
      </div>
      <p aria-live="polite" className="sr-only">
        {caso.titulo}: {caso.resumo}
      </p>
      <Detalhe
        caso={caso}
        estado={{
          aberto: detalhe,
          numero: `${doisDigitos(ativo + 1)} / ${doisDigitos(total)}`,
          onFechar: () => setDetalhe(false),
          rotuloLer: rotulos.ler,
        }}
      />
    </div>
  )
}

/**
 * Casos como a "Image Gallery" (Jainil, 21st.dev, pedido do Rodrigo em
 * 09/12), refeita em CSS e GSAP no lugar do WebGL: todos os casos numa
 * fileira que dá a volta, se arrasta com inércia e anda com a roda na
 * horizontal, as setas e o teclado. O caso do centro fica nítido, com o
 * projeto e o título dentro do cartão; os de fora, menores e desfocados.
 * Clicar no do centro abre o detalhe, com o link para a história. Passa
 * sozinho até a pessoa mexer. A entrada dos cartões está em teste
 * (entrada-mocks.ts).
 */
export function GaleriaCasos({
  cabecalho,
  casos,
  rotulos,
  todos,
}: {
  /** Comando e título da seção, à esquerda. */
  cabecalho: ReactNode
  casos: CasoGaleria[]
  rotulos: Rotulos
  /** Link para todos os casos, à direita do título. */
  todos: ReactNode
}) {
  const efeito = useEfeito()
  const galeria = useGaleria(casos.length)
  const { alvoRef, ativo, pausa } = galeria
  const caso = casos[ativo]

  return (
    <div ref={alvoRef} {...pausa}>
      <div className="mx-auto mb-10 flex max-w-7xl items-end justify-between gap-6 px-4 lg:px-8">
        {cabecalho}
        {todos}
      </div>
      <Palco
        casos={casos}
        efeito={efeito}
        galeria={galeria}
        rotuloLer={rotulos.ler}
      />
      {caso ? (
        <Rodape
          caso={caso}
          galeria={galeria}
          rotulos={rotulos}
          total={casos.length}
        />
      ) : null}
    </div>
  )
}
