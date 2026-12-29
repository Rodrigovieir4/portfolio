"use client"

import { StatusDot } from "@portfolio/ui"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { Pilulas } from "./cta-partes"

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * O CTA 1 (mock de 29/12): o feixe de laser desce com a rolagem e acende o
 * título. Tudo em CSS, sem shader; sem movimento liberado no sistema,
 * aparece parado e aceso.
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
