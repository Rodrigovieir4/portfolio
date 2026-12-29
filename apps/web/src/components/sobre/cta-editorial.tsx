"use client"

import { FINE_POINTER, Magnetic, StatusDot } from "@portfolio/ui"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, Download } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import { type Canal, alvo, CANAIS } from "../inicio/canais"
import {
  TextoRolante,
  useCopiar,
  useCurriculo,
  useHoraSaoPaulo,
} from "./cta-partes"

gsap.registerPlugin(ScrollTrigger)

const MOVIMENTO = "(prefers-reduced-motion: no-preference)"

/** O título em duas linhas: a primeira palavra e o resto. */
function linhasDe(titulo: string) {
  const corte = titulo.indexOf(" ")
  return corte < 0
    ? [titulo]
    : [titulo.slice(0, corte), titulo.slice(corte + 1)]
}

/** A lente que preenche o título onde o mouse passa. */
function lente(titulo: HTMLElement) {
  const cheio = titulo.querySelector<HTMLElement>('[data-editorial="cheio"]')
  if (!cheio) return
  gsap.set(cheio, { "--r": "300rem", "--x": "0px", "--y": "0px" })
  const x = gsap.quickTo(cheio, "--x", { duration: 0.5, ease: "power3" })
  const y = gsap.quickTo(cheio, "--y", { duration: 0.5, ease: "power3" })
  const mover = (e: PointerEvent) => {
    const caixa = titulo.getBoundingClientRect()
    x(e.clientX - caixa.left)
    y(e.clientY - caixa.top)
  }
  const abrir = (r: string) => () =>
    gsap.to(cheio, { "--r": r, duration: 0.8, ease: "expo.out" })
  const [entrar, sair] = [abrir("9rem"), abrir("300rem")]
  titulo.addEventListener("pointermove", mover)
  titulo.addEventListener("pointerenter", entrar)
  titulo.addEventListener("pointerleave", sair)
  return () => {
    titulo.removeEventListener("pointermove", mover)
    titulo.removeEventListener("pointerenter", entrar)
    titulo.removeEventListener("pointerleave", sair)
  }
}

/** A tinta corre da esquerda para a direita conforme a seção sobe. */
function entrada(secao: HTMLElement) {
  const cheio = secao.querySelector('[data-editorial="cheio"]')
  const pecas = secao.querySelectorAll('[data-editorial="peca"]')
  gsap.fromTo(
    cheio,
    { clipPath: "inset(0% 100% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      ease: "none",
      scrollTrigger: {
        end: "top 25%",
        scrub: 0.8,
        start: "top 85%",
        trigger: secao,
      },
    },
  )
  gsap.from(pecas, {
    duration: 1,
    ease: "expo.out",
    opacity: 0,
    scrollTrigger: { start: "top 60%", trigger: secao },
    stagger: 0.06,
    y: 24,
  })
}

function useEditorial() {
  const secao = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = secao.current
    const titulo = el?.querySelector("h2")
    if (!el || !titulo) return
    const mm = gsap.matchMedia()
    mm.add(MOVIMENTO, () => entrada(el))
    mm.add(`${MOVIMENTO} and ${FINE_POINTER}`, () => lente(titulo))
    return () => mm.revert()
  }, [])
  return secao
}

function Linhas({ linhas }: { linhas: string[] }) {
  return linhas.map((linha, i) => (
    <span key={linha} className={cn("block", i > 0 && "sm:text-right")}>
      {linha}
    </span>
  ))
}

/** O botão redondo: magnético, com o creme subindo por dentro no hover. */
function BotaoRedondo({ canal }: { canal: Canal }) {
  const rotulo = useTranslations("sobrePagina.cta")("escrever")
  return (
    <Magnetic strength={0.45} radius={160}>
      <a
        href={canal.url}
        className="group relative grid size-36 place-items-center overflow-hidden rounded-full bg-vinho lg:size-44"
      >
        <span
          aria-hidden
          className="absolute inset-0 scale-0 rounded-full bg-foreground transition-transform duration-500 ease-out group-hover:scale-100 motion-reduce:transition-none"
        />
        <span className="relative flex flex-col items-center gap-1 px-4 text-center text-sm font-medium text-balance transition-colors duration-300 group-hover:text-background">
          <ArrowUpRight className="size-6 transition-transform duration-500 group-hover:rotate-45" />
          {rotulo}
        </span>
      </a>
    </Magnetic>
  )
}

/** Cada canal numa coluna: o nome pequeno em cima e o contato que rola. */
function Coluna({ canal }: { canal: Canal }) {
  const t = useTranslations("sobrePagina.cta")
  const { copiado, copiar } = useCopiar()
  const email = canal.platform === "email"
  const rotulo = (
    <span className="flex gap-2 font-mono text-xs text-muted-foreground">
      {canal.nome}
      {email ? (
        <span className="text-vinho-claro">
          {copiado ? t("copiado") : t("copiar")}
        </span>
      ) : null}
    </span>
  )
  const contato = <TextoRolante>{canal.handle}</TextoRolante>
  return (
    <div
      data-editorial="peca"
      className={cn("flex min-w-0 flex-col gap-2", email && "lg:col-span-2")}
    >
      {rotulo}
      {email ? (
        <button
          type="button"
          onClick={() => copiar(canal.handle)}
          className="group w-fit max-w-full truncate text-left"
        >
          {contato}
        </button>
      ) : (
        <a href={canal.url} {...alvo(canal)} className="group w-fit">
          {contato}
        </a>
      )}
    </div>
  )
}

function Rodape() {
  const t = useTranslations("inicio")
  const horaLocal = useTranslations("sobrePagina.cta")("horaLocal")
  const hora = useHoraSaoPaulo()
  const curriculo = useCurriculo()
  return (
    <>
      <div className="mt-20 grid gap-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-6">
        {CANAIS.map((canal) => (
          <Coluna key={canal.platform} canal={canal} />
        ))}
        <div data-editorial="peca" className="flex flex-col gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            {horaLocal}
          </span>
          <span className="tabular-nums">{hora}</span>
        </div>
      </div>
      <div
        data-editorial="peca"
        className="mt-12 flex flex-wrap items-center justify-between gap-4 font-mono text-xs text-muted-foreground"
      >
        <span className="flex items-center gap-2">
          <StatusDot />
          {t("abertura.disponivel")}
        </span>
        <a href={curriculo} download className="group flex items-center gap-2">
          <Download className="size-3.5" />
          <TextoRolante>{t("contato.curriculo")}</TextoRolante>
        </a>
      </div>
    </>
  )
}

/**
 * 6. Editorial: o convite em tipografia enorme, em contorno; a tinta corre
 * por ele com a rolagem e, com mouse, uma lente preenche onde o cursor
 * passa. Um botão redondo e magnético manda o e-mail; embaixo, os canais
 * em colunas, como um rodapé de revista.
 */
export function Editorial() {
  const t = useTranslations("inicio.contato")
  const secao = useEditorial()
  const linhas = linhasDe(t("titulo"))
  const email = CANAIS.find((canal) => canal.platform === "email")
  return (
    <section ref={secao} className="px-4 pt-24 pb-20 lg:px-8 lg:pt-32">
      <div className="relative mx-auto max-w-7xl">
        <h2 className="relative text-7xl leading-none font-semibold tracking-tight sm:text-8xl lg:text-9xl">
          <span className="sr-only">{t("titulo")}</span>
          <span
            aria-hidden
            className="block text-transparent opacity-70 [-webkit-text-stroke:1.5px_var(--color-foreground)]"
          >
            <Linhas linhas={linhas} />
          </span>
          <span
            aria-hidden
            data-editorial="cheio"
            className="absolute inset-0 block [mask-image:radial-gradient(circle_var(--r,300rem)_at_var(--x,0)_var(--y,0),black_40%,transparent_72%)] text-foreground"
          >
            <Linhas linhas={linhas} />
          </span>
        </h2>
        <div className="mt-12 flex flex-col items-start gap-10 sm:flex-row sm:items-center sm:justify-between">
          <p
            data-editorial="peca"
            className="max-w-md text-lg text-pretty text-muted-foreground"
          >
            {t("texto")}
          </p>
          {email ? <BotaoRedondo canal={email} /> : null}
        </div>
        <Rodape />
      </div>
    </section>
  )
}
