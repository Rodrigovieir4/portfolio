"use client"

import { Magnetic, StatusDot } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { Download } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { alvo, CANAIS } from "../inicio/canais"
import { maquinaLeve } from "../inicio/capacidade"
import {
  BLOCO,
  BlocoCanal,
  Pilulas,
  useCurriculo,
  useHolofote,
  useHoraSaoPaulo,
} from "./cta-partes"

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * Os CTAs com o feixe de laser (mocks de 29/12): 1, o feixe; 4, o feixe com
 * o bento embaixo; 5, o feixe melhorado. Tudo em CSS, sem shader; sem
 * movimento liberado no sistema, aparecem parados e acesos.
 */

const MOVIMENTO = "(prefers-reduced-motion: no-preference)"
const TITULO =
  "text-6xl font-semibold tracking-tight [text-shadow:0_0_48px_color-mix(in_oklch,var(--color-vinho-claro)_40%,transparent)] md:text-8xl"
const TEXTO = "max-w-lg text-xl text-pretty text-muted-foreground"
const SECAO_FEIXE =
  "mx-auto flex max-w-7xl flex-col items-center px-4 pb-24 lg:px-8 lg:pb-32"

/** O feixe desce com a rolagem, bate na linha e acende o título. */
function useFeixe() {
  const secao = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = secao.current
    if (!el) return
    const parte = (nome: string) =>
      el.querySelectorAll(`[data-feixe="${nome}"]`)
    const mm = gsap.matchMedia()
    mm.add(MOVIMENTO, () => {
      const entrada = gsap
        .timeline({
          scrollTrigger: {
            end: "bottom bottom",
            scrub: 0.6,
            start: "top 90%",
            trigger: el,
          },
        })
        .from(parte("raio"), { ease: "none", scaleY: 0 })
        .from(parte("impacto"), { duration: 0.3, scaleX: 0 })
        .from(parte("brilho"), { duration: 0.3, opacity: 0 }, "<")
        .from(
          parte("titulo"),
          { duration: 0.3, filter: "blur(10px)", opacity: 0.1 },
          "<",
        )
        .from(parte("resto"), {
          duration: 0.4,
          opacity: 0,
          stagger: 0.08,
          y: 16,
        })
      const blocos = el.querySelectorAll('[data-feixe="grade"] > *')
      if (blocos.length > 0) {
        entrada.from(
          blocos,
          { duration: 0.4, opacity: 0, stagger: 0.06, y: 24 },
          "<0.1",
        )
      }
    })
    return () => mm.revert()
  }, [])
  return secao
}

/** O raio que desce e a linha de luz onde ele bate. */
function FeixeLuz({ altura }: { altura: string }) {
  return (
    <>
      <div aria-hidden className={cn("relative w-px", altura)}>
        <span
          data-feixe="raio"
          className="absolute inset-0 origin-top bg-linear-to-b from-transparent via-vinho-claro/60 to-vinho-claro"
        />
        <span
          data-feixe="raio"
          className="absolute inset-y-0 -left-1 w-2.5 origin-top bg-linear-to-b from-transparent to-vinho-claro/50 blur-md"
        />
      </div>
      <div aria-hidden className="relative h-px w-full max-w-3xl">
        <span
          data-feixe="brilho"
          className="absolute top-1/2 left-1/2 h-56 w-[40rem] max-w-[90vw] -translate-1/2 rounded-full bg-vinho/35 blur-3xl"
        />
        <span
          data-feixe="impacto"
          className="absolute inset-0 bg-linear-to-r from-transparent via-vinho-claro to-transparent"
        />
      </div>
    </>
  )
}

/**
 * 1. Feixe: um laser vinho desce do fim do README conforme a rolagem, bate
 * numa linha de luz e acende "Vamos conversar."; os canais vêm em pílulas.
 */
export function Feixe() {
  const t = useTranslations("inicio.contato")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const secao = useFeixe()
  return (
    <section ref={secao} className={SECAO_FEIXE}>
      <FeixeLuz altura="h-[45svh]" />
      <div className="relative mt-14 flex flex-col items-center gap-7 text-center">
        <h2 data-feixe="titulo" className={TITULO}>
          {t("titulo")}
        </h2>
        <p data-feixe="resto" className={TEXTO}>
          {t("texto")}
        </p>
        <p
          data-feixe="resto"
          className="flex items-center gap-2 font-mono text-sm text-muted-foreground"
        >
          <StatusDot />
          {disponivel}
        </p>
        <div data-feixe="resto">
          <Pilulas />
        </div>
      </div>
    </section>
  )
}

/**
 * 4. Feixe com bento: o feixe acende o título e, embaixo, os canais entram
 * em blocos com a luz que segue o mouse; uma faixa fecha com a
 * disponibilidade, a hora em São Paulo e o currículo.
 */
export function FeixeBento() {
  const t = useTranslations("inicio.contato")
  const cta = useTranslations("sobrePagina.cta")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const hora = useHoraSaoPaulo()
  const curriculo = useCurriculo()
  const secao = useFeixe()
  const { grade, mover } = useHolofote()
  return (
    <section ref={secao} className={SECAO_FEIXE}>
      <FeixeLuz altura="h-[32svh]" />
      <div className="relative mt-14 flex flex-col items-center gap-6 text-center">
        <h2 data-feixe="titulo" className={TITULO}>
          {t("titulo")}
        </h2>
        <p data-feixe="resto" className={TEXTO}>
          {t("texto")}
        </p>
      </div>
      <div
        ref={grade}
        data-feixe="grade"
        onPointerMove={mover}
        className="group/bento mt-14 grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {CANAIS.map((item) => (
          <BlocoCanal
            key={item.platform}
            canal={item}
            altura="min-h-28 sm:min-h-40"
          />
        ))}
        <div
          data-bloco
          className={cn(
            BLOCO,
            "flex flex-col gap-4 font-mono text-sm text-muted-foreground sm:col-span-2 md:flex-row md:items-center md:justify-between lg:col-span-4",
          )}
        >
          <p className="flex items-center gap-2">
            <StatusDot />
            {disponivel}
          </p>
          <p>
            {cta("horaLocal")} ·{" "}
            <span className="text-foreground tabular-nums">{hora}</span>
          </p>
          <Button asChild variant="contorno" size="cta" className="self-start">
            <a href={curriculo} download>
              <Download />
              {t("curriculo")}
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}

/**
 * O pulso que corre o raio de tempos em tempos e, ao bater, solta uma onda
 * de luz pelo chão e reacende o núcleo. Fica parado até o feixe descer.
 */
function pulsar(el: HTMLElement) {
  const parte = (nome: string) =>
    el.querySelector<HTMLElement>(`[data-feixe="${nome}"]`)
  const [raio, pulso, onda, nucleo] = ["raio", "pulso", "onda", "nucleo"].map(
    parte,
  )
  const ciclo = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.6 })
  if (!raio || !pulso || !onda || !nucleo) return ciclo
  ciclo
    .fromTo(
      pulso,
      { opacity: 0, y: 0 },
      {
        duration: 0.9,
        ease: "power2.in",
        opacity: 1,
        y: () => raio.offsetHeight - pulso.offsetHeight,
      },
    )
    .to(pulso, { duration: 0.12, opacity: 0 })
    .fromTo(
      onda,
      { opacity: 1, scaleX: 0.2 },
      { duration: 1.1, ease: "power2.out", opacity: 0, scaleX: 4 },
      "<",
    )
    .fromTo(
      nucleo,
      { scale: 1.8 },
      { duration: 0.7, ease: "power2.out", scale: 1 },
      "<",
    )
  return ciclo
}

/** A entrada do 5, presa à rolagem; o pulso só liga com ela completa. */
function entradaViva(el: HTMLElement) {
  const parte = (nome: string) => el.querySelectorAll(`[data-feixe="${nome}"]`)
  const titulo = el.querySelector<HTMLElement>('[data-feixe="titulo"]')
  const letras = titulo
    ? SplitText.create(titulo, { tag: "span", type: "words,chars" }).chars
    : []
  // Em máquina fraca, o feixe desce e acende, mas o pulso não repete.
  const ciclo = maquinaLeve() ? undefined : pulsar(el)
  const entrada = gsap.timeline({
    onUpdate: () => {
      if (entrada.progress() > 0.97) ciclo?.resume()
      else ciclo?.pause()
    },
    scrollTrigger: {
      end: "bottom bottom",
      scrub: 0.6,
      start: "top 90%",
      trigger: el,
    },
  })
  entrada
    .from(parte("raio"), { ease: "none", scaleY: 0 })
    .from(parte("impacto"), { duration: 0.3, scaleX: 0 })
    .from(parte("nucleo"), { duration: 0.3, opacity: 0, scale: 0 }, "<")
    .from(parte("brilho"), { duration: 0.4, opacity: 0 }, "<")
    .from(parte("cone"), { duration: 0.4, opacity: 0, scaleY: 0 }, "<")
    .from(
      letras,
      {
        duration: 0.35,
        opacity: 0.06,
        stagger: { each: 0.02, from: "center" },
      },
      "<0.05",
    )
    .from(parte("resto"), { duration: 0.35, opacity: 0, stagger: 0.08, y: 16 })
    .from(
      parte("pilula"),
      {
        duration: 0.35,
        opacity: 0,
        scale: 0.9,
        stagger: { each: 0.05, from: "center" },
        y: 12,
      },
      "<0.1",
    )
}

function useFeixeVivo() {
  const secao = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = secao.current
    if (!el) return
    const mm = gsap.matchMedia()
    mm.add(MOVIMENTO, () => entradaViva(el))
    return () => mm.revert()
  }, [])
  return secao
}

/** O raio do 5: núcleo fino com brilho, pulso que corre e cone de luz. */
function FeixeVivoLuz() {
  return (
    <>
      <div
        aria-hidden
        className="relative h-[50svh] w-16 [mask-image:linear-gradient(to_bottom,transparent,black_35%)]"
      >
        <span
          data-feixe="raio"
          className="absolute inset-y-0 left-1/2 w-8 origin-top -translate-x-1/2 bg-vinho/40 blur-xl"
        />
        <span
          data-feixe="raio"
          className="absolute inset-y-0 left-1/2 w-1.5 origin-top -translate-x-1/2 bg-vinho-claro/70 blur-sm"
        />
        <span
          data-feixe="raio"
          className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-vinho-claro"
        />
        <span
          data-feixe="pulso"
          className="absolute top-0 left-1/2 h-20 w-1 -translate-x-1/2 rounded-full bg-linear-to-b from-transparent via-foreground to-transparent opacity-0"
        />
      </div>
      <div aria-hidden className="relative h-px w-full max-w-4xl">
        <span
          data-feixe="cone"
          className="absolute top-0 left-1/2 h-72 w-[36rem] max-w-[90vw] origin-top -translate-x-1/2 bg-linear-to-b from-vinho/25 to-transparent [clip-path:polygon(46%_0,54%_0,100%_100%,0_100%)]"
        />
        <span
          data-feixe="brilho"
          className="absolute top-1/2 left-1/2 h-64 w-[48rem] max-w-[95vw] -translate-1/2 rounded-full bg-vinho/30 blur-3xl"
        />
        <span
          data-feixe="impacto"
          className="absolute inset-0 bg-linear-to-r from-transparent via-vinho-claro to-transparent"
        />
        <span
          data-feixe="onda"
          className="absolute top-1/2 left-1/2 h-0.5 w-56 -translate-1/2 rounded-full bg-linear-to-r from-transparent via-foreground to-transparent opacity-0"
        />
        <span
          data-feixe="nucleo"
          className="absolute top-1/2 left-1/2 h-1.5 w-28 -translate-1/2 rounded-full bg-foreground/90 blur-sm"
        />
      </div>
    </>
  )
}

/** As pílulas do 5: de vidro, magnéticas, abrindo do centro. */
function PilulasVivas() {
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  const pilula =
    "group flex h-12 items-center gap-2 rounded-full border border-border bg-card/60 px-5 font-mono text-sm backdrop-blur-md transition-colors hover:border-foreground/40"
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {CANAIS.map((item) => (
        <Magnetic key={item.platform} strength={0.25}>
          <a
            data-feixe="pilula"
            data-marca={item.platform}
            href={item.url}
            {...alvo(item)}
            className={pilula}
          >
            <item.Icone className="size-4 text-muted-foreground transition-colors group-hover:cor-marca" />
            {item.nome}
          </a>
        </Magnetic>
      ))}
      <Magnetic strength={0.25}>
        <a
          data-feixe="pilula"
          href={curriculo}
          download
          className="flex h-12 items-center gap-2 rounded-full bg-vinho px-5 font-mono text-sm shadow-lg shadow-vinho/40 transition-colors hover:bg-vinho-claro"
        >
          <Download className="size-4" />
          {rotuloCv}
        </a>
      </Magnetic>
    </div>
  )
}

/**
 * 5. Feixe melhorado: o raio tem núcleo e brilho; ao bater, solta um núcleo
 * branco, um cone de luz desce sobre o título, que acende do centro para as
 * pontas; depois, de tempos em tempos, um pulso corre o raio e solta uma
 * onda no impacto. Os canais vêm em pílulas de vidro, magnéticas.
 */
export function FeixeVivo() {
  const t = useTranslations("inicio.contato")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const secao = useFeixeVivo()
  return (
    <section ref={secao} className={SECAO_FEIXE}>
      <FeixeVivoLuz />
      <div className="relative mt-16 flex flex-col items-center gap-7 text-center">
        <h2 data-feixe="titulo" className={TITULO}>
          {t("titulo")}
        </h2>
        <p data-feixe="resto" className={TEXTO}>
          {t("texto")}
        </p>
        <p
          data-feixe="resto"
          className="flex items-center gap-2 font-mono text-sm text-muted-foreground"
        >
          <StatusDot />
          {disponivel}
        </p>
        <PilulasVivas />
      </div>
    </section>
  )
}
