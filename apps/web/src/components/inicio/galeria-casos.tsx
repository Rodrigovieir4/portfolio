"use client"

import type { KeyboardEvent, ReactNode } from "react"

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
import { cn } from "@/lib/utils"

import { type Variante, useVariante } from "./galeria-variantes"
import { useEntrada } from "./use-entrada"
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

/**
 * A tela do projeto, que entra em desfoque na primeira vez e clareia um pouco
 * com o mouse em cima; por cima, os blocos que a revelam quando o cartão entra
 * pela borda (revelar-pixels.ts). O invólucro `data-revelar` e a linha
 * `data-laser` servem aos outros jeitos de revelar (revelar-efeitos.ts).
 */
function Midia({ foto }: { foto: string }) {
  return (
    <>
      <span data-revelar className="absolute inset-0">
        <span className="absolute inset-0 entrada-desfoque">
          <Image
            src={foto}
            alt=""
            fill
            draggable={false}
            sizes="(min-width: 1024px) 20vw, 70vw"
            className="object-cover object-top transition duration-300 group-hover:scale-[1.015] group-hover:brightness-110"
          />
        </span>
      </span>
      <span
        data-laser
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-vinho-claro opacity-0 luz-vinho"
      />
      <canvas
        aria-hidden
        width={5}
        height={7}
        className="pointer-events-none absolute inset-0 size-full pixelado"
      />
    </>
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

/** Só na variante "reflexo": a tela espelhada embaixo, sumindo. */
function Reflexo({ foto }: { foto: string }) {
  return (
    <span
      data-reflexo
      aria-hidden
      className="pointer-events-none relative mt-2 block h-20 overflow-hidden rounded-2xl mask-b-from-0% opacity-30"
    >
      <span className="absolute inset-x-0 top-0 block h-[calc(var(--cartao)*var(--proporcao))] -scale-y-100">
        <Image
          src={foto}
          alt=""
          fill
          sizes="(min-width: 1024px) 20vw, 70vw"
          className="object-cover object-top"
        />
      </span>
    </span>
  )
}

/**
 * Um cartão da faixa: em cima, o rótulo em mono (o número e o projeto); a
 * moldura com a tela, que a faixa encurta e recorta (use-faixa.ts); no do
 * centro, a legenda.
 */
function Cartao({
  acoes,
  caso,
}: {
  acoes: {
    ativo: boolean
    /** "07 / 23", no rótulo, para ninguém se perder na volta. */
    numero: string
    onClick: () => void
    onKeyDown: (evento: KeyboardEvent) => void
    refCartao: (no: HTMLElement | null) => void
    reflexo?: boolean
    rotuloLer: string
  }
  caso: CasoGaleria
}) {
  const { ativo, numero, onClick, onKeyDown, refCartao, rotuloLer } = acoes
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
      className="group absolute top-(--topo) left-1/2 -ml-[calc(var(--cartao)/2)] w-(--cartao) origin-top text-left will-change-transform outline-none select-none"
    >
      <span
        data-rotulo
        className="absolute top-0 left-0 max-w-full origin-bottom-left -translate-y-[calc(100%+0.5rem)] truncate font-mono text-xs tracking-widest text-muted-foreground uppercase transition-colors group-data-[ativo=true]:text-vinho-claro"
      >
        <span data-numero className="tabular-nums">
          {numero}
        </span>{" "}
        · {caso.projeto}
      </span>
      <span
        data-moldura
        className="relative block h-[calc(var(--cartao)*var(--proporcao))] overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-shadow duration-500 group-focus-visible:ring-2 group-focus-visible:ring-vinho-claro group-data-[ativo=true]:ring-vinho-claro/60"
      >
        <Midia foto={caso.foto} />
        <Legenda caso={caso} rotuloLer={rotuloLer} />
      </span>
      {acoes.reflexo ? <Reflexo foto={caso.foto} /> : null}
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
function useGaleria(total: number, variante: Variante) {
  const passagem = usePassagem()
  const faixa = useFaixa({ onMexeu: passagem.mexer, total, variante })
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
  galeria,
  rotuloLer,
  variante,
}: {
  casos: CasoGaleria[]
  galeria: ReturnType<typeof useGaleria>
  rotuloLer: string
  variante: Variante
}) {
  const { arrastar, ativo, cartoesRef, clicar, palcoRef, tecla } = galeria
  const total = doisDigitos(casos.length)
  return (
    <div className="relative overflow-x-clip">
      <div
        ref={palcoRef}
        {...arrastar.handlers}
        className={cn(
          "relative h-[calc(var(--cartao)*var(--proporcao)*var(--escala)+var(--topo)+var(--extra))] cursor-grab touch-pan-y active:cursor-grabbing",
          variante.classe,
        )}
      >
        {casos.map((item, indice) => (
          <Cartao
            key={item.slug}
            caso={item}
            acoes={{
              ativo: indice === ativo,
              numero: `${doisDigitos(indice + 1)} / ${total}`,
              onClick: () => clicar(indice),
              onKeyDown: tecla,
              refCartao: (no) => {
                cartoesRef.current[indice] = no
              },
              reflexo: variante.reflexo,
              rotuloLer,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** Embaixo do cartão do centro: só as setas, como numa volta sem fim. */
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
  const { ativo, detalhe, escolher, setDetalhe } = galeria
  return (
    <div className="mt-10 flex justify-center lg:mt-12">
      <Setas ativo={ativo} escolher={escolher} rotulos={rotulos} />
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
 * horizontal, as setas, o teclado e, no computador, a rolagem da página.
 * A forma é a do original (faixa-curva.ts): os de fora encurtam e a borda de
 * cima curva perto da borda da tela; quem entra pela borda se revela em
 * blocos (revelar-pixels.ts). Cada cartão traz em cima o número e o projeto;
 * o do centro, a legenda por dentro. Embaixo, só as setas. Clicar no do
 * centro abre o detalhe, com o link para a história. Passa sozinho até a
 * pessoa mexer.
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
  const variante = useVariante()
  const galeria = useGaleria(casos.length, variante)
  const { alvoRef, ativo, pausa } = galeria
  const caso = casos[ativo]

  return (
    <div ref={alvoRef} {...pausa} className="relative">
      <div className="mx-auto mb-12 flex max-w-7xl items-end justify-between gap-6 px-4 lg:px-8">
        {cabecalho}
        {todos}
      </div>
      <Palco
        casos={casos}
        galeria={galeria}
        rotuloLer={rotulos.ler}
        variante={variante}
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
