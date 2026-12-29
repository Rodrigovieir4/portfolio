"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot, TiltCard } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Download, RotateCcw } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import {
  type PointerEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { cn } from "@/lib/utils"

import { type Canal, alvo, CANAIS } from "../inicio/canais"

gsap.registerPlugin(ScrollTrigger)

/*
 * Mocks do fim da página Sobre, segunda rodada (29/12): o Rodrigo não quis
 * nenhum dos cinco primeiros. Trocados pelo painel de `?mocks`; sem
 * escolha, fica o contato da home.
 */

const SECAO = "mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-32"

function useCurriculo() {
  return traduzir(profile.resumeUrl, useLocale() as Locale)
}

/** Copia um texto e lembra qual foi, por dois segundos. */
function useCopiar() {
  const [copiado, setCopiado] = useState<null | string>(null)
  const copiar = (texto: string) => {
    void navigator.clipboard.writeText(texto).then(() => {
      setCopiado(texto)
      setTimeout(() => setCopiado(null), 2000)
    })
  }
  return { copiado, copiar }
}

function assinarRelogio(avisar: () => void) {
  const id = setInterval(avisar, 15_000)
  return () => clearInterval(id)
}

/** A hora em São Paulo; no servidor, um marcador (a real só no cliente). */
function useHoraSaoPaulo() {
  const locale = useLocale()
  return useSyncExternalStore(
    assinarRelogio,
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      }).format(new Date()),
    () => "--:--",
  )
}

/** Os canais em pílulas, com a cor de cada um no hover, e o currículo. */
function Pilulas() {
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  const pilula =
    "group flex h-11 items-center gap-2 rounded-full border border-border px-5 font-mono text-sm transition-colors hover:border-foreground/40"
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {CANAIS.map((item) => (
        <a
          key={item.platform}
          data-marca={item.platform}
          href={item.url}
          {...alvo(item)}
          className={pilula}
        >
          <item.Icone className="size-4 text-muted-foreground transition-colors group-hover:cor-marca" />
          {item.nome}
        </a>
      ))}
      <a
        href={curriculo}
        download
        className="flex h-11 items-center gap-2 rounded-full bg-vinho px-5 font-mono text-sm transition-colors hover:bg-vinho-claro"
      >
        <Download className="size-4" />
        {rotuloCv}
      </a>
    </div>
  )
}

/** O feixe desce com a rolagem, bate na linha e acende o título. */
function useFeixe() {
  const secao = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = secao.current
    if (!el) return
    const parte = (nome: string) =>
      el.querySelectorAll(`[data-feixe="${nome}"]`)
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap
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
    })
    return () => mm.revert()
  }, [])
  return secao
}

/**
 * 1. Feixe: um laser vinho desce do fim do README conforme a rolagem, bate
 * numa linha de luz e acende "Vamos conversar."; os canais vêm em pílulas.
 * Ecoa o feixe da abertura da home, em CSS (sem shader).
 */
function Feixe() {
  const t = useTranslations("inicio.contato")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const secao = useFeixe()
  return (
    <section
      ref={secao}
      className="mx-auto flex max-w-7xl flex-col items-center px-4 pb-24 lg:px-8 lg:pb-32"
    >
      <div aria-hidden className="relative h-[45svh] w-px">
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
      <div className="relative mt-14 flex flex-col items-center gap-7 text-center">
        <h2
          data-feixe="titulo"
          className="text-6xl font-semibold tracking-tight [text-shadow:0_0_48px_color-mix(in_oklch,var(--color-vinho-claro)_40%,transparent)] md:text-8xl"
        >
          {t("titulo")}
        </h2>
        <p
          data-feixe="resto"
          className="max-w-lg text-xl text-pretty text-muted-foreground"
        >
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

/** Cada bloco guarda onde está o mouse, para a luz segui-lo por dentro. */
function useHolofote() {
  const grade = useRef<HTMLDivElement>(null)
  function mover(evento: PointerEvent<HTMLDivElement>) {
    const blocos = grade.current?.querySelectorAll<HTMLElement>("[data-bloco]")
    for (const bloco of blocos ?? []) {
      const caixa = bloco.getBoundingClientRect()
      bloco.style.setProperty("--x", `${evento.clientX - caixa.left}px`)
      bloco.style.setProperty("--y", `${evento.clientY - caixa.top}px`)
    }
  }
  return { grade, mover }
}

const BLOCO =
  "relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/25 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_oklch,var(--color-vinho-claro)_16%,transparent),transparent_65%)] before:opacity-0 before:transition-opacity before:duration-300 group-hover/bento:before:opacity-100"

function BlocoCanal({ canal }: { canal: Canal }) {
  const t = useTranslations("sobrePagina.cta")
  const { copiado, copiar } = useCopiar()
  const classe = cn(BLOCO, "group flex min-h-36 flex-col text-left md:min-h-52")
  const email = canal.platform === "email"
  const acao = copiado ? t("copiado") : t("copiar")
  const conteudo = (
    <>
      <canal.Icone className="size-8 text-muted-foreground transition-colors duration-300 group-hover:cor-marca" />
      <span
        aria-hidden
        className="absolute top-6 right-6 font-mono text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        {email ? "⧉" : "↗"}
      </span>
      <span className="mt-auto flex flex-col gap-1">
        <span className="text-2xl font-semibold tracking-tight">
          {canal.nome}
        </span>
        <span className="truncate font-mono text-xs text-muted-foreground">
          {canal.handle}
        </span>
        {email ? (
          <span className="font-mono text-xs text-vinho-claro">{acao}</span>
        ) : null}
      </span>
    </>
  )
  if (email) {
    return (
      <button
        type="button"
        data-bloco
        data-marca={canal.platform}
        onClick={() => copiar(canal.handle)}
        className={classe}
      >
        {conteudo}
      </button>
    )
  }
  return (
    <a
      data-bloco
      data-marca={canal.platform}
      href={canal.url}
      {...alvo(canal)}
      className={classe}
    >
      {conteudo}
    </a>
  )
}

/**
 * 2. Bento: um bloco grande com o convite, a disponibilidade, a hora agora
 * em São Paulo e o currículo; um bloco por canal. Uma luz vinho segue o
 * mouse por dentro dos blocos. O e-mail copia ao clicar.
 */
function Bento() {
  const t = useTranslations("inicio.contato")
  const cta = useTranslations("sobrePagina.cta")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const hora = useHoraSaoPaulo()
  const curriculo = useCurriculo()
  const { grade, mover } = useHolofote()
  return (
    <section className={SECAO}>
      <div
        ref={grade}
        onPointerMove={mover}
        className="group/bento grid gap-3 md:grid-cols-4"
      >
        <div
          data-bloco
          className={cn(
            BLOCO,
            "flex flex-col justify-between gap-12 md:col-span-2 md:row-span-2 md:p-10",
          )}
        >
          <div className="flex flex-col gap-5">
            <h2 className="text-5xl font-semibold tracking-tight md:text-7xl">
              {t("titulo")}
            </h2>
            <p className="max-w-md text-lg text-pretty text-muted-foreground">
              {t("texto")}
            </p>
          </div>
          <div className="flex flex-col gap-4 font-mono text-sm text-muted-foreground">
            <p className="flex items-center gap-2">
              <StatusDot />
              {disponivel}
            </p>
            <p>
              {cta("horaLocal")} ·{" "}
              <span className="text-foreground tabular-nums">{hora}</span>
            </p>
            <Button
              asChild
              variant="contorno"
              size="cta"
              className="self-start"
            >
              <a href={curriculo} download>
                <Download />
                {t("curriculo")}
              </a>
            </Button>
          </div>
        </div>
        {CANAIS.map((item) => (
          <BlocoCanal key={item.platform} canal={item} />
        ))}
      </div>
    </section>
  )
}

const FACE =
  "absolute inset-0 flex flex-col justify-between rounded-2xl border border-border p-7 shadow-[0_30px_80px_-20px_color-mix(in_oklch,var(--color-vinho)_45%,transparent)] [backface-visibility:hidden]"

function Frente({ virado, virar }: { virado: boolean; virar: () => void }) {
  const locale = useLocale() as Locale
  const t = useTranslations("sobrePagina.cta")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  return (
    <div
      inert={virado}
      className={cn(FACE, "bg-linear-140 from-card from-35% to-vinho/60")}
    >
      <div className="flex items-center justify-between font-mono text-sm">
        <span>
          <span className="text-vinho-claro">❯</span> rodrigo-vieira
        </span>
        <StatusDot />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-3xl font-semibold tracking-tight md:text-4xl">
          {profile.name}
        </p>
        <p className="text-muted-foreground">
          {traduzir(profile.headline, locale)}
        </p>
      </div>
      <div className="flex items-end justify-between gap-4 font-mono text-xs text-muted-foreground">
        <span>{disponivel}</span>
        <span>São Paulo · BR</span>
      </div>
      <button
        type="button"
        onClick={virar}
        aria-label={t("virar")}
        className="absolute inset-0 rounded-2xl"
      />
    </div>
  )
}

function Verso({ virado, voltar }: { virado: boolean; voltar: () => void }) {
  const t = useTranslations("sobrePagina.cta")
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  return (
    <div
      inert={!virado}
      className={cn(FACE, "[transform:rotateY(180deg)] bg-card")}
    >
      <ul className="flex flex-col">
        {CANAIS.map((item) => (
          <li key={item.platform} data-marca={item.platform}>
            <a
              href={item.url}
              {...alvo(item)}
              className="group flex items-center gap-3 border-b border-border py-2.5 text-sm"
            >
              <item.Icone className="size-4 text-muted-foreground transition-colors group-hover:cor-marca" />
              <span className="font-medium">{item.nome}</span>
              <span className="ml-auto truncate font-mono text-xs text-muted-foreground max-sm:hidden">
                {item.handle}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between font-mono text-sm">
        <a
          href={curriculo}
          download
          className="flex items-center gap-2 text-vinho-claro transition-colors hover:text-foreground"
        >
          <Download className="size-4" />
          {rotuloCv}
        </a>
        <button
          type="button"
          onClick={voltar}
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <RotateCcw className="size-3.5" />
          {t("voltar")}
        </button>
      </div>
    </div>
  )
}

/**
 * 3. Cartão de visita: inclina seguindo o mouse e vira ao clicar; na frente,
 * nome, cargo e disponibilidade; no verso, os canais e o currículo.
 */
function Cartao() {
  const t = useTranslations("inicio.contato")
  const cta = useTranslations("sobrePagina.cta")
  const [virado, setVirado] = useState(false)
  return (
    <section className={cn(SECAO, "flex flex-col items-center gap-12")}>
      <h2 className="text-center text-5xl font-semibold tracking-tight md:text-7xl">
        {t("titulo")}
      </h2>
      <TiltCard className="w-full max-w-xl">
        <div className="[perspective:1600px]">
          <div
            className={cn(
              "relative aspect-[3/4] transition-transform duration-700 ease-out [transform-style:preserve-3d] sm:aspect-[1.75]",
              virado && "[transform:rotateY(180deg)]",
            )}
          >
            <Frente virado={virado} virar={() => setVirado(true)} />
            <Verso virado={virado} voltar={() => setVirado(false)} />
          </div>
        </div>
      </TiltCard>
      <p className="font-mono text-xs text-muted-foreground">{cta("virar")}</p>
    </section>
  )
}

export const CTAS = [Feixe, Bento, Cartao]
