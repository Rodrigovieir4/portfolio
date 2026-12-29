"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot, TiltCard } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import { Download, RotateCcw } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useState } from "react"

import { cn } from "@/lib/utils"

import { alvo, CANAIS } from "../inicio/canais"
import { Cracha } from "./cta-cracha"
import { Editorial } from "./cta-editorial"
import { Feixe } from "./cta-feixe"
import {
  BLOCO,
  BlocoCanal,
  SECAO,
  useCurriculo,
  useHolofote,
  useHoraSaoPaulo,
} from "./cta-partes"
import { Seda } from "./cta-seda"
import { Vidro } from "./cta-vidro"

/*
 * Mocks do fim da página Sobre (29/12): o Rodrigo não quis nenhum dos cinco
 * primeiros; segunda rodada com feixe (cta-feixe.tsx), bento e cartão, e
 * depois o feixe com bento (4) e o feixe melhorado (5). Trocados pelo
 * painel de `?mocks`; sem escolha, fica o contato da home.
 */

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

export const CTAS = [Feixe, Bento, Cartao, Vidro, Cracha, Editorial, Seda]
