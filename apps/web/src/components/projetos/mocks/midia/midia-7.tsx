"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import {
  type PanInfo,
  type Transition,
  motion,
  useReducedMotion,
} from "motion/react"
import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Ampliada } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { type PropsMock, Surgir } from "../partes"

/*
 * Mídia 7, "baralho" (30/12, escolhida em 31/12): as telas viram uma pilha
 * de cartas 16:10, cada uma levemente deslocada e girada, com a foto
 * cobrindo a carta inteira (sem sobra). Os prints de celular entram já
 * juntos, três lado a lado, em quadros 16:10 (`scripts/compor-telas.mjs`).
 * Arrastar a de cima e soltar com força joga a carta para o lado e ela
 * volta por baixo, para o fundo; as setas em traço e as setas do teclado
 * fazem o mesmo (a da esquerda puxa a carta do fundo de volta para cima).
 * Contador em mono. No lg, o vídeo fica ao lado
 * (7 colunas e o baralho em 5); no celular, em cima. Em tela baixa, a
 * mídia estreita para caber com o topo na primeira tela, sem rolar (31/12;
 * a conta supõe o topo com uns 31rem, folga incluída; sem vídeo, o
 * baralho sozinho também estreita pela altura). Sem moldura nem borda
 * (pedido, 31/12): só o vídeo e as fotos, de canto arredondado; no hover,
 * o laser do Jogar dá a volta na borda do vídeo e da carta de cima. Na
 * abertura, o vídeo e o baralho sobem depois do topo. Clicar sem arrastar
 * amplia a carta de cima.
 */

/** As quatro cartas que aparecem; o resto fica escondido sob a última. */
const LUGARES = [
  { rotate: 0, x: 0, y: 0 },
  { rotate: 4, x: 18, y: 8 },
  { rotate: -5, x: -16, y: 16 },
  { rotate: 2.5, x: 10, y: 24 },
]

/** Quem fica por cima (literais, pelo Tailwind). */
const CAMADA = ["z-40", "z-30", "z-20", "z-10"]

/** Até onde a carta jogada vai antes de voltar por baixo, em px. */
const FORA = 320

const MOLA = { damping: 26, stiffness: 260, type: "spring" } as const

/** A jogada: em 0,3 s a carta está fora, e é aí que troca de camada. */
const JOGADA: Transition = {
  duration: 0.6,
  ease: [0.22, 1, 0.36, 1],
  times: [0, 0.5, 1],
}

const SETA =
  "flex h-11 items-center justify-center px-2 text-foreground/60 transition-[color,translate] duration-300 ease-out-expo hover:text-foreground lg:h-9"

const doisDigitos = (n: number) => String(n).padStart(2, "0")

interface Jogada {
  indice: number
  lado: -1 | 1
}

type Passar = (p: { lado?: -1 | 1; sentido: -1 | 1 }) => void

interface Controle {
  /** Amplia a de cima, se o gesto não foi um arrasto. */
  abrir: () => void
  arrastar: (sim: boolean) => void
  jogada: Jogada | null
  passar: Passar
}

interface DadosCarta {
  foto: string
  indice: number
  posicao: number
  rotulo: string
  sizes: string
}

function alvo(posicao: number) {
  const visivel = Math.min(posicao, LUGARES.length - 1)
  const lugar = LUGARES[visivel] ?? { rotate: 0, x: 0, y: 0 }
  return {
    ...lugar,
    opacity: posicao < LUGARES.length ? 1 : 0,
    scale: 1 - visivel * 0.025,
  }
}

/** A carta jogada sai para o lado e volta; as outras só assentam. */
function animacao({ carta, jogada }: { carta: number; jogada: Jogada | null }) {
  const fim = alvo(carta)
  if (!jogada) return fim
  return {
    ...fim,
    opacity: [null, 1, fim.opacity],
    x: [null, jogada.lado * FORA, fim.x],
  }
}

/**
 * O vídeo de apresentação, como na mídia 1: começa sozinho e sem som (o
 * som fica nos controles); com movimento reduzido ou em máquina fraca,
 * espera o play.
 */
function VideoMudo({
  className,
  idioma,
  projeto,
  rotulos,
}: PropsMock & { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (maquinaLeve()) return
    el.muted = true
    el.play().catch(() => undefined)
  }, [])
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
      className={cn("block aspect-video w-full bg-background", className)}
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

/** A face da carta: só a tela, o laser no hover; setas do teclado passam. */
function Face({ carta, controle }: { carta: DadosCarta; controle: Controle }) {
  return (
    <button
      type="button"
      tabIndex={carta.posicao === 0 ? 0 : -1}
      aria-label={`${carta.rotulo} ${carta.indice + 1}`}
      onClick={controle.abrir}
      onKeyDown={(e) => {
        const sentido = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[
          e.key as "ArrowLeft"
        ]
        if (!sentido) return
        e.preventDefault()
        controle.passar({ sentido })
      }}
      className="group relative block size-full cursor-[inherit] rounded-2xl shadow-2xl shadow-void/60"
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        <Image
          src={carta.foto}
          alt=""
          fill
          draggable={false}
          sizes={carta.sizes}
          className="object-cover"
        />
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl p-0.5 opacity-0 drop-shadow-sm drop-shadow-vinho-claro/60 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </button>
  )
}

/** Uma carta: só a de cima arrasta, recebe o foco e amplia. */
function Carta({ carta, controle }: { carta: DadosCarta; controle: Controle }) {
  const reduzido = useReducedMotion()
  const topo = carta.posicao === 0
  const jogando = !reduzido && controle.jogada?.indice === carta.indice
  const soltar = (_: unknown, { offset, velocity }: PanInfo) => {
    if (Math.abs(offset.x) < 90 && Math.abs(velocity.x) < 500) return
    controle.passar({ lado: offset.x < 0 ? -1 : 1, sentido: 1 })
  }
  return (
    <motion.div
      data-carta
      initial={false}
      animate={animacao({
        carta: carta.posicao,
        jogada: jogando ? controle.jogada : null,
      })}
      transition={
        reduzido
          ? { duration: 0 }
          : { default: MOLA, opacity: JOGADA, x: JOGADA }
      }
      drag={topo ? "x" : false}
      dragSnapToOrigin
      whileDrag={{ scale: 1.02 }}
      onPointerDown={() => controle.arrastar(false)}
      onDragStart={() => controle.arrastar(true)}
      onDragEnd={soltar}
      aria-hidden={!topo || undefined}
      className={cn(
        "absolute inset-0 transition-[z-index] duration-300 ease-[steps(1,end)] motion-reduce:transition-none",
        CAMADA[carta.posicao] ?? "z-0",
        topo && "cursor-grab active:cursor-grabbing",
      )}
    >
      <Face carta={carta} controle={controle} />
    </motion.div>
  )
}

/** A ordem da pilha (a de cima primeiro) e a última jogada. */
function usePilha(total: number) {
  const [ordem, setOrdem] = useState(() => [...Array(total).keys()])
  const [jogada, setJogada] = useState<Jogada | null>(null)
  const passar = ({ lado, sentido }: { lado?: -1 | 1; sentido: -1 | 1 }) => {
    if (ordem.length < 2) return
    const [topo = 0, ...resto] = ordem
    if (sentido === 1) {
      setOrdem([...resto, topo])
      setJogada({ indice: topo, lado: lado ?? 1 })
      return
    }
    const fundo = ordem.at(-1) ?? 0
    setOrdem([fundo, ...ordem.slice(0, -1)])
    setJogada({ indice: fundo, lado: lado ?? -1 })
  }
  return { jogada, ordem, passar }
}

/** "❯ 03/15" e as setas em traço. */
function Comandos({
  passar,
  rotulos,
  topo,
  total,
}: {
  passar: Passar
  rotulos: PropsMock["rotulos"]["midia"]
  topo: number
  total: number
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="font-mono text-xs text-muted-foreground tabular-nums">
        <span className="text-vinho-claro">❯</span>{" "}
        <span className="text-foreground">{doisDigitos(topo + 1)}</span>/
        {doisDigitos(total)}
      </p>
      <div className={cn("flex gap-1", total < 2 && "invisible")}>
        <button
          type="button"
          className={cn(SETA, "hover:-translate-x-0.5")}
          aria-label={rotulos.anterior}
          onClick={() => passar({ sentido: -1 })}
        >
          <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
        <button
          type="button"
          className={cn(SETA, "hover:translate-x-0.5")}
          aria-label={rotulos.proxima}
          onClick={() => passar({ sentido: 1 })}
        >
          <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
      </div>
    </div>
  )
}

/** Passou a carta com o foco nela: o foco segue para a nova de cima. */
function useFocoNoTopo({
  ordem,
  palco,
}: {
  ordem: number[]
  palco: RefObject<HTMLDivElement | null>
}) {
  useEffect(() => {
    const foco = document.activeElement
    if (!foco?.closest("[data-carta]") || !palco.current?.contains(foco)) return
    palco.current
      .querySelector<HTMLButtonElement>(
        "[data-carta]:not([aria-hidden]) button",
      )
      ?.focus()
  }, [ordem, palco])
}

/** A pilha, o foco, o gesto e a carta ampliada, juntos. */
function useBaralho(total: number) {
  const { jogada, ordem, passar } = usePilha(total)
  const [vez, setVez] = useState<null | number>(null)
  const arrastou = useRef(false)
  const palco = useRef<HTMLDivElement>(null)
  useFocoNoTopo({ ordem, palco })
  const topo = ordem[0] ?? 0
  const controle: Controle = {
    abrir: () => {
      if (!arrastou.current) setVez(topo)
      arrastou.current = false
    },
    arrastar: (sim) => {
      arrastou.current = sim
    },
    jogada,
    passar,
  }
  return { controle, ordem, palco, setVez, topo, vez }
}

function Baralho({
  projeto,
  rotulos,
  solto,
}: Omit<PropsMock, "idioma"> & { solto: boolean }) {
  const { fotos } = projeto
  const { controle, ordem, palco, setVez, topo, vez } = useBaralho(fotos.length)
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        solto &&
          "mx-auto w-full max-w-3xl lg:max-w-[min(48rem,calc((100svh-38rem)*1.6))]",
      )}
    >
      {/* A folga em volta deixa as cartas de baixo aparecerem giradas. */}
      <div ref={palco} className="px-4 pt-2 pb-7">
        <div className="relative aspect-16/10">
          {fotos.map((foto, indice) => (
            <Carta
              key={foto}
              carta={{
                foto,
                indice,
                posicao: ordem.indexOf(indice),
                rotulo: rotulos.midia.ampliar,
                sizes: solto
                  ? "(min-width: 768px) 60vw, 90vw"
                  : "(min-width: 1024px) 38vw, 90vw",
              }}
              controle={controle}
            />
          ))}
        </div>
      </div>
      <Comandos
        passar={controle.passar}
        rotulos={rotulos.midia}
        topo={topo}
        total={fotos.length}
      />
      <Ampliada
        fotos={fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </div>
  )
}

export function Midia7(props: PropsMock) {
  const { projeto, rotulos } = props
  const temFotos = projeto.fotos.length > 0
  if (!projeto.video && !temFotos) return null
  return (
    <section
      aria-label={rotulos.midia.galeria}
      className="flex flex-col gap-8 lg:mx-auto lg:grid lg:w-full lg:max-w-[calc((100svh-31rem)*3.05+4.3rem)] lg:grid-cols-12 lg:gap-10"
    >
      {/* Entram depois do topo, um após o outro (31/12). */}
      {projeto.video ? (
        <Surgir
          atraso={0.45}
          className={cn(
            "group/video relative rounded-2xl lg:self-start",
            temFotos ? "lg:col-span-7" : "lg:col-span-12",
          )}
        >
          <VideoMudo {...props} className="rounded-2xl" />
          {/* O laser do Jogar dá a volta na borda no hover (31/12), com 2 px
              e brilho para aparecer sobre telas claras. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 borda-laser rounded-2xl p-0.5 opacity-0 drop-shadow-sm drop-shadow-vinho-claro/60 transition-opacity duration-500 group-focus-within/video:opacity-100 group-hover/video:opacity-100"
          />
        </Surgir>
      ) : null}
      {temFotos ? (
        <Surgir
          atraso={0.55}
          className={
            projeto.video ? "lg:col-span-5 lg:self-center" : "lg:col-span-12"
          }
        >
          <Baralho projeto={projeto} rotulos={rotulos} solto={!projeto.video} />
        </Surgir>
      ) : null}
    </section>
  )
}
