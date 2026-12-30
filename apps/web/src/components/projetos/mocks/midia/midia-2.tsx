"use client"

import { ChevronLeft, ChevronRight, Play } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Ampliada, useArrastar } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { type PropsMock, Surgir } from "../partes"

/*
 * Mídia 2, "palco com fita" (30/12): um palco 16:9 na moldura da mídia 1,
 * que abre no vídeo; embaixo, uma fita fina com o pôster e as telas. Clicar
 * numa miniatura troca o palco num esmaecer curto com desfoque; a ativa
 * ganha o laser correndo na borda. As setas do teclado passam, a fita
 * arrasta com o mouse e clicar no palco, quando é foto, amplia. As peças
 * comuns às mídias 2 a 4 (vídeo mudo, regra de movimento) moram aqui.
 */

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Seta só em traço, como na mídia 1. */
const SETA =
  "flex items-center justify-center p-1.5 text-foreground/60 transition-[color,opacity] duration-300 ease-out-expo hover:text-foreground disabled:pointer-events-none disabled:opacity-25"

/** Pode mexer sozinho: sem movimento reduzido e fora de máquina fraca. */
export function comMovimento() {
  return (
    !matchMedia("(prefers-reduced-motion: reduce)").matches && !maquinaLeve()
  )
}

/**
 * O vídeo de apresentação, mudo e tocando sozinho como na mídia 1 (com
 * movimento reduzido ou máquina fraca, espera o play). Fora de cena
 * (`ativo` falso), pausa; de volta, toca de novo.
 */
export function VideoMudo({
  ativo = true,
  className,
  idioma,
  projeto,
  rotulos,
}: PropsMock & { ativo?: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!ativo) {
      el.pause()
      return
    }
    if (comMovimento()) el.play().catch(() => undefined)
  }, [ativo])
  return (
    <video
      ref={ref}
      src={projeto.video}
      poster={projeto.capa}
      controls
      muted
      loop
      playsInline
      preload="none"
      className={className}
    >
      {/* Sem fala: o texto já está na tela; a legenda avisa a trilha. */}
      <track
        kind="captions"
        src={`/projetos/legenda-${idioma}.vtt`}
        srcLang={idioma}
        label={rotulos.midia.legenda}
      />
    </video>
  )
}

/** Projeto sem vídeo nem telas: o bloco vinho da mídia 1. */
export function EmBreve({ rotulo }: { rotulo: string }) {
  return (
    <div className="flex aspect-video w-full items-end rounded-3xl bloco-vinho p-6">
      <span className="font-mono text-sm">{rotulo}</span>
    </div>
  )
}

/** A foto do palco, inteira sobre o escuro; tela de celular fica no meio. */
function FotoDoPalco({
  aoAmpliar,
  foto,
  rotulo,
}: {
  aoAmpliar: () => void
  foto: string
  rotulo: string
}) {
  const reduzido = useReducedMotion()
  return (
    <motion.button
      type="button"
      aria-label={rotulo}
      onClick={aoAmpliar}
      initial={{ filter: "blur(14px)", opacity: 0, scale: 1.015 }}
      animate={{ filter: "blur(0px)", opacity: 1, scale: 1 }}
      exit={{ filter: "blur(14px)", opacity: 0 }}
      transition={{ duration: reduzido ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-0 cursor-zoom-in bg-background"
    >
      <Image
        src={foto}
        alt=""
        fill
        sizes="(min-width: 1280px) 76rem, 100vw"
        className="object-contain"
      />
    </motion.button>
  )
}

/** O palco: o vídeo no fundo e, por cima, a foto da vez. */
function Palco({
  aoAmpliar,
  ativo,
  props,
}: {
  aoAmpliar: () => void
  ativo: number
  props: PropsMock
}) {
  const { projeto, rotulos } = props
  const foto = ativo - (projeto.video ? 1 : 0)
  return (
    <div className="rounded-3xl border border-border bg-card p-1.5 md:p-2">
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-background">
        {projeto.video ? (
          <VideoMudo
            {...props}
            ativo={foto < 0}
            className="absolute inset-0 size-full"
          />
        ) : null}
        <AnimatePresence initial={false}>
          {foto >= 0 ? (
            <FotoDoPalco
              key={foto}
              aoAmpliar={aoAmpliar}
              foto={projeto.fotos[foto] ?? ""}
              rotulo={`${rotulos.midia.ampliar} ${foto + 1}`}
            />
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Uma miniatura da fita; a ativa acende e ganha o laser na borda. */
function Miniatura({
  ativa,
  aoEscolher,
  imagem,
  rotulo,
  video,
}: {
  ativa: boolean
  aoEscolher: () => void
  imagem?: string
  rotulo: string
  video: boolean
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      aria-current={ativa || undefined}
      onClick={aoEscolher}
      className={cn(
        "relative block aspect-video w-20 cursor-[inherit] overflow-hidden rounded-lg bg-card opacity-40 transition-opacity duration-300 hover:opacity-80 md:w-24",
        ativa && "opacity-100 hover:opacity-100",
      )}
    >
      {imagem ? (
        <Image
          src={imagem}
          alt=""
          fill
          draggable={false}
          sizes="96px"
          className="object-cover object-top"
        />
      ) : null}
      {video ? (
        <span className="absolute inset-0 m-auto flex size-6 items-center justify-center rounded-full bg-background/70 backdrop-blur-sm">
          <Play
            aria-hidden
            strokeWidth={1.25}
            className="size-3 translate-x-px fill-foreground text-foreground"
          />
        </span>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "absolute inset-0 rounded-lg",
          ativa ? "borda-laser" : "border border-border",
        )}
      />
    </button>
  )
}

/** Leva a miniatura ativa para o meio da fita. */
function useCentralizar(
  trilho: RefObject<HTMLUListElement | null>,
  ativo: number,
) {
  useEffect(() => {
    const el = trilho.current
    const item = el?.children[ativo]
    if (!el || !(item instanceof HTMLElement)) return
    el.scrollTo({
      behavior: "smooth",
      left: item.offsetLeft - (el.clientWidth - item.offsetWidth) / 2,
    })
  }, [trilho, ativo])
}

/** A fita de miniaturas: pôster do vídeo e telas; arrasta com o mouse. */
function Fita({
  ativo,
  props,
  setAtivo,
}: {
  ativo: number
  props: PropsMock
  setAtivo: (i: number) => void
}) {
  const { projeto, rotulos } = props
  const trilho = useRef<HTMLUListElement>(null)
  const { arrastando, eventos } = useArrastar(trilho)
  useCentralizar(trilho, ativo)
  const itens = [...(projeto.video ? [projeto.capa] : []), ...projeto.fotos]
  return (
    <ul
      ref={trilho}
      {...eventos}
      className={cn(
        "relative col-span-2 flex [scrollbar-width:none] gap-2 overflow-x-auto mask-x-from-94% p-1 select-none md:col-span-1 md:cursor-grab",
        arrastando && "md:cursor-grabbing",
      )}
    >
      {itens.map((imagem, i) => (
        <li key={`${i}-${imagem}`} className="shrink-0">
          <Miniatura
            ativa={i === ativo}
            aoEscolher={() => setAtivo(i)}
            imagem={imagem}
            rotulo={`${rotulos.midia.galeria} ${i + 1}/${itens.length}`}
            video={Boolean(projeto.video) && i === 0}
          />
        </li>
      ))}
    </ul>
  )
}

/** "01/16" no mono, com a posição acesa e o total apagado. */
function Contador({ ativo, total }: { ativo: number; total: number }) {
  return (
    <p
      aria-live="polite"
      className="font-mono text-xs text-muted-foreground tabular-nums"
    >
      <span className="text-foreground">{doisDigitos(ativo + 1)}</span>/
      {doisDigitos(total)}
    </p>
  )
}

function Setas({
  ativo,
  passar,
  props,
  total,
}: {
  ativo: number
  passar: (sentido: -1 | 1) => void
  props: PropsMock
  total: number
}) {
  const { rotulos } = props
  return (
    <div className="flex justify-self-end md:order-last">
      <button
        type="button"
        className={SETA}
        aria-label={rotulos.midia.anterior}
        disabled={ativo === 0}
        onClick={() => passar(-1)}
      >
        <ChevronLeft aria-hidden strokeWidth={1.25} className="size-6" />
      </button>
      <button
        type="button"
        className={SETA}
        aria-label={rotulos.midia.proxima}
        disabled={ativo === total - 1}
        onClick={() => passar(1)}
      >
        <ChevronRight aria-hidden strokeWidth={1.25} className="size-6" />
      </button>
    </div>
  )
}

/**
 * As setas do teclado passam o palco quando o foco está na seção; no
 * vídeo, elas ficam com o vídeo (avançar e voltar), e a foto ampliada
 * tem as suas.
 */
function useTeclas({
  passar,
  secao,
}: {
  passar: (sentido: -1 | 1) => void
  secao: RefObject<HTMLElement | null>
}) {
  const atual = useRef(passar)
  useEffect(() => {
    atual.current = passar
  })
  useEffect(() => {
    const el = secao.current
    if (!el) return
    const tecla = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLVideoElement) return
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      e.preventDefault()
      atual.current(e.key === "ArrowLeft" ? -1 : 1)
    }
    el.addEventListener("keydown", tecla)
    return () => el.removeEventListener("keydown", tecla)
  }, [secao])
}

function Galeria(props: PropsMock) {
  const { projeto, rotulos } = props
  const desvio = projeto.video ? 1 : 0
  const total = projeto.fotos.length + desvio
  const secao = useRef<HTMLElement>(null)
  const [ativo, setAtivo] = useState(0)
  const [aberta, setAberta] = useState(false)
  const passar = (sentido: -1 | 1) =>
    setAtivo((a) => Math.min(total - 1, Math.max(0, a + sentido)))
  useTeclas({ passar, secao })
  return (
    <section
      ref={secao}
      aria-label={rotulos.midia.galeria}
      className="flex flex-col gap-4"
    >
      <Palco aoAmpliar={() => setAberta(true)} ativo={ativo} props={props} />
      <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2 md:grid-cols-[auto_1fr_auto]">
        <Contador ativo={ativo} total={total} />
        <Setas ativo={ativo} passar={passar} props={props} total={total} />
        <Fita ativo={ativo} props={props} setAtivo={setAtivo} />
      </div>
      {/* Passando na foto grande, o palco acompanha por trás. */}
      <Ampliada
        fotos={projeto.fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={aberta ? ativo - desvio : null}
        setVez={(v) => (v === null ? setAberta(false) : setAtivo(v + desvio))}
      />
    </section>
  )
}

export function Midia2(props: PropsMock) {
  const { projeto, rotulos } = props
  if (!projeto.video && projeto.fotos.length === 0)
    return <EmBreve rotulo={rotulos.midia.emBreve} />
  return (
    <Surgir>
      <Galeria {...props} />
    </Surgir>
  )
}
