"use client"

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@portfolio/ui/components/dialog"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import {
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { cn } from "@/lib/utils"

export interface RotulosMidia {
  ampliar: string
  anterior: string
  emBreve: string
  galeria: string
  legenda: string
  proxima: string
}

/** Seta sem fundo nem borda: só o traço, que acende no hover. */
const SETA =
  "flex items-center justify-center p-2 text-foreground/60 transition-[color,opacity,translate] duration-300 ease-out-expo hover:text-foreground disabled:pointer-events-none disabled:opacity-0"

/** A imagem ampliada, com as setas para passar sem fechar. */
export function Ampliada({
  fotos,
  nome,
  rotulos,
  vez,
  setVez,
}: {
  fotos: string[]
  nome: string
  rotulos: RotulosMidia
  vez: null | number
  setVez: (v: null | number) => void
}) {
  const atual = vez ?? 0
  return (
    <Dialog
      open={vez !== null}
      onOpenChange={(aberto) => !aberto && setVez(null)}
    >
      <DialogContent className="gap-3 bg-background/95 p-3 sm:max-w-6xl">
        <DialogTitle className="font-mono text-xs text-muted-foreground">
          {nome} · {atual + 1}/{fotos.length}
        </DialogTitle>
        <div className="relative h-[75dvh] w-full">
          <Image
            src={fotos[atual] ?? ""}
            alt=""
            fill
            sizes="90vw"
            className="object-contain"
          />
        </div>
        <div className="flex justify-center gap-6">
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.anterior}
            disabled={atual === 0}
            onClick={() => setVez(atual - 1)}
          >
            <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.proxima}
            disabled={atual === fotos.length - 1}
            onClick={() => setVez(atual + 1)}
          >
            <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

interface Gesto {
  inicio: number
  moveu: boolean
  rolagem: number
  tempo: number
  ultimo: number
  velocidade: number
}

/**
 * Arrastar a fileira com o mouse (o toque já rola sozinho), com um resto
 * de inércia ao soltar. Passou de 5px, vira arrasto e o clique não amplia.
 */
export function useArrastar(trilho: RefObject<HTMLUListElement | null>) {
  const gesto = useRef<Gesto | null>(null)
  const arrastou = useRef(false)
  const [arrastando, setArrastando] = useState(false)
  const onPointerDown = (e: PointerEvent) => {
    const el = trilho.current
    if (e.pointerType !== "mouse" || e.button !== 0 || !el) return
    arrastou.current = false
    gesto.current = {
      inicio: e.clientX,
      moveu: false,
      rolagem: el.scrollLeft,
      tempo: e.timeStamp,
      ultimo: e.clientX,
      velocidade: 0,
    }
  }
  const onPointerMove = (e: PointerEvent) => {
    const [g, el] = [gesto.current, trilho.current]
    if (!g || !el) return
    const dx = e.clientX - g.inicio
    if (!g.moveu && Math.abs(dx) < 5) return
    if (!g.moveu) {
      g.moveu = true
      el.setPointerCapture(e.pointerId)
      setArrastando(true)
    }
    g.velocidade = (e.clientX - g.ultimo) / Math.max(e.timeStamp - g.tempo, 1)
    g.ultimo = e.clientX
    g.tempo = e.timeStamp
    el.scrollLeft = g.rolagem - dx
  }
  const soltar = () => {
    const [g, el] = [gesto.current, trilho.current]
    gesto.current = null
    if (!g?.moveu || !el) return
    arrastou.current = true
    setArrastando(false)
    // Velocidade em px/ms, contida para um puxão não atravessar a fileira.
    const v = Math.max(-3, Math.min(3, g.velocidade))
    el.scrollBy({ behavior: "smooth", left: -v * 220 })
  }
  const eventos = {
    onClickCapture: (e: {
      preventDefault(): void
      stopPropagation(): void
    }) => {
      if (!arrastou.current) return
      e.preventDefault()
      e.stopPropagation()
    },
    onPointerCancel: soltar,
    onPointerDown,
    onPointerMove,
    onPointerUp: soltar,
  }
  return { arrastando, eventos }
}

/** Se a fileira está no começo e no fim, para as setas e o desfoque. */
function useBordas(trilho: RefObject<HTMLUListElement | null>) {
  const [bordas, setBordas] = useState({ fim: false, inicio: true })
  useEffect(() => {
    const el = trilho.current
    if (!el) return
    const medir = () =>
      setBordas({
        fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
        inicio: el.scrollLeft <= 2,
      })
    medir()
    // As telas carregam depois e mudam a largura da fileira.
    const observador = new ResizeObserver(medir)
    for (const item of el.children) observador.observe(item)
    el.addEventListener("scroll", medir, { passive: true })
    return () => {
      observador.disconnect()
      el.removeEventListener("scroll", medir)
    }
  }, [trilho])
  return bordas
}

/** As telas lado a lado, cada uma numa moldura escura; clicar amplia. */
function Telas({
  fotos,
  rotulos,
  setVez,
}: {
  fotos: string[]
  rotulos: RotulosMidia
  setVez: (v: number) => void
}) {
  return fotos.map((foto, i) => (
    <li key={foto} className="h-56 shrink-0 md:h-80">
      <button
        type="button"
        aria-label={`${rotulos.ampliar} ${i + 1}`}
        onClick={() => setVez(i)}
        className="block h-full cursor-[inherit] rounded-2xl border border-border bg-card p-1 transition-colors duration-300 hover:border-vinho-claro/50"
      >
        <Image
          src={foto}
          alt=""
          width={0}
          height={0}
          draggable={false}
          sizes="(min-width: 768px) 40vw, 80vw"
          className="h-full w-auto rounded-xl"
        />
      </button>
    </li>
  ))
}

/** As setas nas pontas da fileira, na altura das telas (só com mouse). */
function Pontas({
  fim,
  inicio,
  passar,
  rotulos,
}: {
  fim: boolean
  inicio: boolean
  passar: (sentido: -1 | 1) => void
  rotulos: RotulosMidia
}) {
  return (
    <>
      <button
        type="button"
        className={cn(
          SETA,
          "absolute top-1/2 left-0 hidden -translate-y-1/2 hover:-translate-x-0.5 md:flex",
        )}
        aria-label={rotulos.anterior}
        disabled={inicio}
        onClick={() => passar(-1)}
      >
        <ChevronLeft aria-hidden strokeWidth={1.25} className="size-8" />
      </button>
      <button
        type="button"
        className={cn(
          SETA,
          "absolute top-1/2 right-0 hidden -translate-y-1/2 hover:translate-x-0.5 md:flex",
        )}
        aria-label={rotulos.proxima}
        disabled={fim}
        onClick={() => passar(1)}
      >
        <ChevronRight aria-hidden strokeWidth={1.25} className="size-8" />
      </button>
    </>
  )
}

/**
 * Fileira de telas do projeto: rola de lado, arrasta com o mouse e as
 * setas ficam na altura das telas, nas pontas, sobre o desfoque da borda.
 */
function Carrossel({
  fotos,
  nome,
  rotulos,
}: {
  fotos: string[]
  nome: string
  rotulos: RotulosMidia
}) {
  const trilho = useRef<HTMLUListElement>(null)
  const [vez, setVez] = useState<null | number>(null)
  const { arrastando, eventos } = useArrastar(trilho)
  const { fim, inicio } = useBordas(trilho)
  const passar = (sentido: -1 | 1) => {
    const el = trilho.current
    if (el)
      el.scrollBy({ behavior: "smooth", left: sentido * el.clientWidth * 0.8 })
  }
  return (
    <section aria-label={rotulos.galeria} className="relative">
      <ul
        ref={trilho}
        {...eventos}
        className={cn(
          "flex [scrollbar-width:none] gap-3 overflow-x-auto select-none md:cursor-grab",
          arrastando && "md:cursor-grabbing",
          !inicio && "mask-l-from-90%",
          !fim && "mask-r-from-90%",
        )}
      >
        <Telas fotos={fotos} rotulos={rotulos} setVez={setVez} />
      </ul>
      <Pontas fim={fim} inicio={inicio} passar={passar} rotulos={rotulos} />
      <Ampliada
        fotos={fotos}
        nome={nome}
        rotulos={rotulos}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}

/**
 * O vídeo de apresentação numa moldura escura. Começa sozinho e sem som
 * ao abrir a página (o som fica nos controles); com movimento reduzido ou
 * em máquina fraca, espera a pessoa dar o play.
 */
function Apresentacao({
  capa,
  idioma,
  legenda,
  video,
}: {
  capa?: string
  idioma: string
  legenda: string
  video: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (maquinaLeve()) return
    el.muted = true
    el.play().catch(() => undefined)
  }, [])
  return (
    <div className="rounded-3xl border border-border bg-card p-1.5 md:p-2">
      <video
        ref={ref}
        src={video}
        poster={capa}
        controls
        muted
        loop
        playsInline
        preload="none"
        className="block aspect-video w-full rounded-2xl bg-background"
      >
        {/* Sem fala: o texto já está na tela; a legenda avisa a trilha. */}
        <track
          kind="captions"
          src={`/projetos/legenda-${idioma}.vtt`}
          srcLang={idioma}
          label={legenda}
        />
      </video>
    </div>
  )
}

/**
 * Abre a página do projeto: o vídeo de apresentação (rodando sem som) e,
 * embaixo, o carrossel com as telas reais do produto.
 */
export function MidiaProjeto({
  capa,
  fotos,
  idioma,
  nome,
  rotulos,
  video,
}: {
  capa?: string
  fotos: string[]
  idioma: string
  nome: string
  rotulos: RotulosMidia
  video?: string
}) {
  if (!video && fotos.length === 0) {
    return (
      <div className="mt-4 flex aspect-video w-full items-end rounded-3xl bloco-vinho p-6">
        <span className="font-mono text-sm">{rotulos.emBreve}</span>
      </div>
    )
  }
  return (
    <div className="mt-4 flex flex-col gap-4">
      {video ? (
        <Apresentacao
          capa={capa}
          idioma={idioma}
          legenda={rotulos.legenda}
          video={video}
        />
      ) : null}
      {fotos.length > 0 ? (
        <Carrossel fotos={fotos} nome={nome} rotulos={rotulos} />
      ) : null}
    </div>
  )
}
