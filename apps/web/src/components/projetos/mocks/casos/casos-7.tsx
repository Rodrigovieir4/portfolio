"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import {
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 7, "galeria arrastável" (30/12): os casos numa faixa de cartões em
 * pé, no espírito da galeria de casos do início (galeria-casos.tsx), mas
 * sem prender a página. A faixa anda arrastando com o mouse, com um embalo
 * ao soltar; no toque, fica o deslize nativo. As setas, só o glifo, ficam
 * dos lados e apagam nas pontas.
 */

const dois = (n: number) => String(n).padStart(2, "0")

/** Quanto o mouse anda antes de virar arrasto (e não clique). */
const LIMIAR = 5

const reduzido = () => matchMedia("(prefers-reduced-motion: reduce)").matches

/** Se a faixa está no começo, no fim, e se sobra conteúdo para rolar. */
function usePontas(trilho: RefObject<HTMLUListElement | null>) {
  const [pontas, setPontas] = useState({ fim: true, inicio: true })
  useEffect(() => {
    const el = trilho.current
    if (!el) return
    const medir = () =>
      setPontas((antes) => {
        const inicio = el.scrollLeft <= 1
        const fim = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
        return antes.inicio === inicio && antes.fim === fim
          ? antes
          : { fim, inicio }
      })
    medir()
    const olho = new ResizeObserver(medir)
    olho.observe(el)
    el.addEventListener("scroll", medir, { passive: true })
    return () => {
      olho.disconnect()
      el.removeEventListener("scroll", medir)
    }
  }, [trilho])
  return pontas
}

/** O estado do arrasto, guardado fora do render. */
const ARRASTO = { arrastou: false, id: -1, inicio: 0 }
const MOVIMENTO = { rolagem: 0, t: 0, v: 0, x: 0 }

/** Solta a faixa com a velocidade do arrasto, freando a cada quadro. */
function useEmbalo(trilho: RefObject<HTMLUListElement | null>) {
  const quadro = useRef(0)
  useEffect(() => () => cancelAnimationFrame(quadro.current), [])
  const parar = () => cancelAnimationFrame(quadro.current)
  const embalar = (inicial: number) => {
    // Teto de 40 px por quadro: o embalo anda no máximo uns dois cartões.
    let v = Math.max(-40, Math.min(40, inicial))
    const passo = () => {
      const el = trilho.current
      v *= 0.92
      el?.scrollBy({ behavior: "instant", left: -v })
      if (el && Math.abs(v) > 0.3) quadro.current = requestAnimationFrame(passo)
    }
    quadro.current = requestAnimationFrame(passo)
  }
  return { embalar, parar }
}

/**
 * Arrasto com o mouse (o toque fica com o deslize nativo). O ponteiro só é
 * capturado depois do limiar, para o clique simples chegar ao cartão; o
 * clique que fecha um arrasto é engolido.
 */
function useArrastar(trilho: RefObject<HTMLUListElement | null>) {
  const s = useRef({ ...ARRASTO })
  const m = useRef({ ...MOVIMENTO })
  const [arrastando, setArrastando] = useState(false)
  const { embalar, parar } = useEmbalo(trilho)

  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return
    parar()
    s.current = { ...ARRASTO, id: e.pointerId, inicio: e.clientX }
    const rolagem = trilho.current?.scrollLeft ?? 0
    m.current = { rolagem, t: e.timeStamp, v: 0, x: e.clientX }
  }
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const el = trilho.current
    if (!el || s.current.id !== e.pointerId) return
    const dx = e.clientX - s.current.inicio
    if (!s.current.arrastou) {
      if (Math.abs(dx) < LIMIAR) return
      s.current.arrastou = true
      el.setPointerCapture(e.pointerId)
      setArrastando(true)
    }
    const { t, x } = m.current
    const v = (e.clientX - x) / Math.max(e.timeStamp - t, 1)
    m.current = { ...m.current, t: e.timeStamp, v, x: e.clientX }
    el.scrollTo({ behavior: "instant", left: m.current.rolagem - dx })
  }
  const onPointerUp = (e: PointerEvent<HTMLUListElement>) => {
    if (s.current.id !== e.pointerId) return
    s.current.id = -1
    setArrastando(false)
    // Parado antes de soltar, não embala. A velocidade vai em px/quadro.
    const parado = e.timeStamp - m.current.t > 80
    if (s.current.arrastou && !parado && !reduzido()) embalar(m.current.v * 16)
  }
  const onClickCapture = (e: MouseEvent<HTMLUListElement>) => {
    // detail 0 é o Enter do teclado: esse sempre passa.
    if (!s.current.arrastou || e.detail === 0) return
    s.current.arrastou = false
    e.preventDefault()
    e.stopPropagation()
  }
  const handlers = {
    onClickCapture,
    onDragStart: (e: MouseEvent) => e.preventDefault(),
    onPointerCancel: onPointerUp,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  }
  return { arrastando, handlers }
}

/** Seta só com o glifo, sem fundo nem borda; apaga na ponta. */
function Seta({
  desligada,
  oculta,
  onClick,
  sentido,
}: {
  desligada: boolean
  /** Tudo cabe na tela: a seta some, mas guarda o lugar. */
  oculta: boolean
  onClick: () => void
  sentido: -1 | 1
}) {
  return (
    // Fora do Tab e do leitor: o teclado já anda pelos cartões, e a faixa
    // rola sozinha até o cartão com foco.
    <button
      type="button"
      aria-hidden
      tabIndex={-1}
      disabled={desligada}
      onClick={onClick}
      className={cn(
        "hidden w-8 shrink-0 py-2 text-foreground/60 transition-[color,opacity] duration-300 hover:text-foreground disabled:pointer-events-none disabled:opacity-20 md:block",
        oculta && "invisible",
      )}
    >
      {sentido < 0 ? (
        <ChevronLeft strokeWidth={1.25} className="mx-auto size-8" />
      ) : (
        <ChevronRight strokeWidth={1.25} className="mx-auto size-8" />
      )}
    </button>
  )
}

/** Um cartão em pé: a tela e, embaixo, a posição, o número e o título. */
function Cartao({
  caso,
  numero,
}: {
  caso: CasoCartao
  /** "03 / 08", como na galeria do início. */
  numero: string
}) {
  const metrica = caso.metricas[0]
  return (
    <Link
      href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
      draggable={false}
      className="group block outline-none"
    >
      <span className="relative block aspect-5/7 overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-[scale,filter,box-shadow] duration-300 group-hover:scale-[1.015] group-hover:brightness-108 group-focus-visible:ring-2 group-focus-visible:ring-vinho-claro">
        {caso.foto ? (
          <Image
            src={caso.foto}
            alt=""
            fill
            draggable={false}
            sizes="20rem"
            className="object-cover object-top"
          />
        ) : null}
        {/* Tudo embaixo, no degradê: em cima, o número brigaria com a barra
            das telas (status do celular, menu do site). */}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-background from-50% via-background/90 via-70% to-transparent p-5 pt-28">
          <span className="font-mono text-xs tracking-widest text-vinho-claro tabular-nums">
            ❯ {numero}
          </span>
          {metrica ? (
            <span className="flex min-w-0 items-baseline gap-2">
              <span className="shrink-0 font-numeros text-3xl leading-none">
                {metrica.valor}
              </span>
              <span className="truncate font-mono text-xs text-foreground/70">
                {metrica.rotulo}
              </span>
            </span>
          ) : null}
          <span className="line-clamp-3 text-xl font-semibold tracking-tight text-balance text-foreground transition-colors group-hover:text-vinho-claro">
            {caso.titulo}
          </span>
        </span>
      </span>
    </Link>
  )
}

/** A faixa: setas dos lados (do tablet para cima) e os cartões no meio. */
function Faixa({ casos }: { casos: CasoCartao[] }) {
  const trilho = useRef<HTMLUListElement>(null)
  const { arrastando, handlers } = useArrastar(trilho)
  const { fim, inicio } = usePontas(trilho)
  const sobra = !(inicio && fim)
  const passar = (sentido: -1 | 1) => {
    const el = trilho.current
    el?.scrollBy({
      behavior: reduzido() ? "auto" : "smooth",
      left: sentido * el.clientWidth * 0.8,
    })
  }
  return (
    // Com folga dos lados (1400px+), as setas saem para o vão da página e os
    // cartões alinham com o rótulo; antes disso, ficam por dentro.
    <div className="flex items-center gap-4 min-[1400px]:-mx-12">
      <Seta
        desligada={inicio}
        oculta={!sobra}
        onClick={() => passar(-1)}
        sentido={-1}
      />
      <ul
        ref={trilho}
        {...handlers}
        className={cn(
          "flex min-w-0 flex-1 snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto py-2 select-none md:gap-5 pointer-fine:snap-none",
          sobra && "pointer-fine:cursor-grab",
          arrastando && "pointer-fine:cursor-grabbing",
        )}
      >
        {casos.map((caso, i) => (
          <li key={caso.slug} className="w-64 shrink-0 snap-start md:w-72">
            <Cartao
              caso={caso}
              numero={`${dois(i + 1)} / ${dois(casos.length)}`}
            />
          </li>
        ))}
      </ul>
      <Seta
        desligada={fim}
        oculta={!sobra}
        onClick={() => passar(1)}
        sentido={1}
      />
    </div>
  )
}

export function Casos7({ projeto, rotulos }: PropsMock) {
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section
      data-mock-casos
      className="flex flex-col gap-8 border-t border-border pt-10"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {dois(casos.length)}
        </span>
      </h2>
      <Faixa casos={casos} />
    </section>
  )
}
