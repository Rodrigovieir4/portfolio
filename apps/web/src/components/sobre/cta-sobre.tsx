"use client"

import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { Download } from "lucide-react"
import {
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
} from "motion/react"
import { useTranslations } from "next-intl"
import { type ComponentType, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { type Canal, alvo, CANAIS } from "../inicio/canais"
import { usePodeWebGL } from "./cena"
import { LinhaStatus, useCurriculo } from "./cta-partes"
import { iniciarSeda } from "./seda-shader"

gsap.registerPlugin(ScrollTrigger, SplitText)

/** Um canal, ou o currículo (sem canal, baixa em vez de abrir). */
interface Item {
  canal?: Canal
  Icone: ComponentType<{ className?: string }>
  nome: string
  url: string
}

/** Cada ícone cresce conforme o mouse chega perto, com mola. */
function ItemDoca({
  item,
  mouseX,
}: {
  item: Item
  mouseX: MotionValue<number>
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const distancia = useTransform(mouseX, (x) => {
    const caixa = ref.current?.getBoundingClientRect()
    return caixa ? x - caixa.left - caixa.width / 2 : Infinity
  })
  const perto = useTransform(distancia, [-150, 0, 150], [52, 80, 52])
  const tamanho = useSpring(perto, { damping: 14, mass: 0.12, stiffness: 170 })
  useMotionValueEvent(tamanho, "change", (valor) => {
    ref.current?.style.setProperty("--tam", `${valor}px`)
  })
  const extra = item.canal ? alvo(item.canal) : { download: true }
  return (
    <a
      ref={ref}
      aria-label={item.nome}
      data-marca={item.canal?.platform}
      href={item.url}
      {...extra}
      className={cn(
        "group relative grid size-(--tam) shrink-0 place-items-center rounded-2xl border border-foreground/10 [--tam:2.75rem] sm:[--tam:3.25rem]",
        item.canal ? "bg-card/80" : "bg-vinho",
      )}
    >
      <item.Icone className="size-1/2 transition-colors group-hover:cor-marca" />
      <span className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 translate-y-1 rounded-md bg-foreground px-2 py-1 font-mono text-xs whitespace-nowrap text-background opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.nome}
      </span>
    </a>
  )
}

/** A doca de vidro: os canais e o currículo, separados por um traço. */
function Doca() {
  const mouseX = useMotionValue(Infinity)
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  const canais: Item[] = CANAIS.map((canal) => ({ canal, ...canal }))
  const cv: Item = { Icone: Download, nome: rotuloCv, url: curriculo }
  return (
    <div
      onPointerLeave={() => mouseX.set(Infinity)}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") mouseX.set(e.clientX)
      }}
      className="flex h-20 items-end gap-2 rounded-3xl border border-foreground/10 bg-background/40 p-2 shadow-2xl shadow-background backdrop-blur-xl sm:gap-3 sm:p-3"
    >
      {canais.map((item) => (
        <ItemDoca key={item.nome} item={item} mouseX={mouseX} />
      ))}
      <span aria-hidden className="mx-1 h-10 w-px self-center bg-border" />
      <ItemDoca item={cv} mouseX={mouseX} />
    </div>
  )
}

type Seda = ReturnType<typeof iniciarSeda>

/**
 * A animação presa à rolagem: um traço de laser aparece no meio do cartão e
 * se abre nele inteiro; o título sobe palavra por palavra e o resto vem
 * depois. A seda também corre com a rolagem, além do tempo.
 */
function entrada(cartao: HTMLElement, seda?: Seda) {
  const titulo = cartao.querySelector("h2")
  const feixe = cartao.querySelector('[data-seda="feixe"]')
  if (!titulo || !feixe) return
  const { words } = SplitText.create(titulo, { mask: "words", type: "words" })
  const linha = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      end: "center 55%",
      scrub: 0.8,
      start: "top 95%",
      trigger: cartao,
    },
  })
  linha
    .fromTo(feixe, { scaleY: 0 }, { duration: 0.25, scaleY: 1 })
    .fromTo(
      cartao,
      { clipPath: "inset(0% 49.6% 0% 49.6% round 1rem)" },
      { clipPath: "inset(0% 0% 0% 0% round 1rem)", ease: "power2.inOut" },
    )
    .to(feixe, { duration: 0.3, opacity: 0 }, "<0.4")
    .from(words, { stagger: 0.08, yPercent: 110 }, "<")
    .from(cartao.querySelectorAll("[data-seda='peca']"), {
      opacity: 0,
      stagger: 0.1,
      y: 24,
    })
  if (!seda) return
  ScrollTrigger.create({
    end: "bottom top",
    onUpdate: ({ progress }) => seda.rolar(progress * 4),
    start: "top bottom",
    trigger: cartao,
  })
}

function useSeda() {
  const cartao = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const webgl = usePodeWebGL()
  useEffect(() => {
    const el = cartao.current
    if (!el) return
    const seda = webgl && tela.current ? iniciarSeda(tela.current) : undefined
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => entrada(el, seda))
    return () => {
      seda?.parar()
      mm.revert()
    }
  }, [webgl])
  return { cartao, tela, webgl }
}

/**
 * O fim da página Sobre (escolhido por ele em 29/12, entre sete mocks): um
 * cartão da largura da janela do README, com um tecido vinho que ondula
 * devagar e se abre em volta do mouse (shader próprio, WebGL 2). Na frente,
 * o convite e uma doca de vidro com os canais, que crescem com a
 * aproximação do mouse. Sem placa de vídeo ou com menos movimento, o fundo
 * fica num brilho vinho parado.
 */
export function CtaSobre() {
  const t = useTranslations("inicio.contato")
  const { cartao, tela, webgl } = useSeda()
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 lg:px-8 lg:pb-32">
      <div
        ref={cartao}
        className="relative isolate overflow-hidden rounded-2xl border border-border bg-card"
      >
        {webgl ? (
          <canvas
            ref={tela}
            aria-hidden
            className="absolute inset-0 -z-10 size-full"
          />
        ) : (
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-radial from-vinho/40 via-vinho/10 to-transparent"
          />
        )}
        <span
          aria-hidden
          data-seda="feixe"
          className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-vinho-claro opacity-0 shadow-lg shadow-vinho motion-safe:opacity-100"
        />
        <div className="flex min-h-[80svh] flex-col items-center justify-center gap-8 px-4 py-24 text-center">
          <h2 className="text-6xl font-semibold tracking-tight text-balance md:text-8xl">
            {t("titulo")}
          </h2>
          <p
            data-seda="peca"
            className="max-w-md text-lg text-pretty text-muted-foreground"
          >
            {t("texto")}
          </p>
          <div data-seda="peca">
            <LinhaStatus className="justify-center" />
          </div>
          <div data-seda="peca" className="mt-6">
            <Doca />
          </div>
        </div>
      </div>
    </section>
  )
}
