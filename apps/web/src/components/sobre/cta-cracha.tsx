"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import { ArrowUpRight, Download } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import dynamic from "next/dynamic"
import { useMemo, useRef } from "react"

import { alvo, CANAIS } from "../inicio/canais"
import { useNaTela, usePodeWebGL } from "./cena"
import { LinhaStatus, TextoRolante, useCurriculo } from "./cta-partes"

const CenaCracha = dynamic(() => import("./cracha-cena"), { ssr: false })

/** Os canais em linhas, com o contato de cada um à direita. */
function ListaCanais() {
  return (
    <ul className="border-t border-border">
      {CANAIS.map((canal) => (
        <li key={canal.platform} className="border-b border-border">
          <a
            data-marca={canal.platform}
            href={canal.url}
            {...alvo(canal)}
            className="group flex items-center gap-4 py-4"
          >
            <canal.Icone className="size-5 text-muted-foreground transition-colors group-hover:cor-marca" />
            <span className="text-xl font-medium">
              <TextoRolante>{canal.nome}</TextoRolante>
            </span>
            <span className="ml-auto truncate font-mono text-xs text-muted-foreground max-sm:hidden">
              {canal.handle}
            </span>
            <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground max-sm:ml-auto" />
          </a>
        </li>
      ))}
    </ul>
  )
}

function useTextosCracha() {
  const locale = useLocale() as Locale
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const { city, state } = profile.location
  return useMemo(
    () => ({
      cargo: traduzir(profile.headline, locale),
      disponivel,
      local: `${city}, ${state}`,
      nome: profile.name,
    }),
    [locale, disponivel, city, state],
  )
}

/** Sem WebGL: o crachá parado, em HTML, inclinado no fim do cordão. */
function CrachaParado() {
  const textos = useTextosCracha()
  return (
    <div aria-hidden className="flex h-full flex-col items-center">
      <span className="h-1/4 w-3 bg-vinho" />
      <div className="flex aspect-5/7 w-64 rotate-3 flex-col rounded-2xl border border-border bg-card p-6 shadow-2xl shadow-vinho/20">
        <span className="mx-auto h-2 w-14 rounded-full bg-background" />
        <span className="mt-6 font-mono text-sm">
          <span className="text-vinho-claro">❯</span> rodrigo-vieira
        </span>
        <span className="mt-auto text-3xl leading-none font-semibold tracking-tight">
          {textos.nome}
        </span>
        <span className="mt-2 text-sm text-muted-foreground">
          {textos.cargo}
        </span>
        <span className="mt-6 h-px bg-vinho-claro" />
        <span className="mt-4 flex items-center gap-2 font-mono text-xs">
          <StatusDot />
          {textos.disponivel}
        </span>
      </div>
    </div>
  )
}

/**
 * 5. Crachá: o crachá do Rodrigo pendurado num cordão vinho, em 3D e com
 * física. Entra caindo e balançando quando a seção aparece; dá para puxar e
 * soltar. Ao lado, o convite e os canais em linhas.
 */
export function Cracha() {
  const t = useTranslations("inicio.contato")
  const secao = useRef<HTMLElement>(null)
  const webgl = usePodeWebGL()
  const naTela = useNaTela(secao)
  const textos = useTextosCracha()
  const curriculo = useCurriculo()
  return (
    <section
      ref={secao}
      className="mx-auto grid max-w-7xl items-center gap-x-12 px-4 pb-24 lg:grid-cols-2 lg:px-8"
    >
      <div className="h-[70svh] [mask-image:linear-gradient(to_bottom,transparent,black_18%)] lg:order-last lg:h-[88svh]">
        {webgl ? (
          <CenaCracha ativa={naTela} textos={textos} />
        ) : (
          <CrachaParado />
        )}
      </div>
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          <h2 className="text-6xl font-semibold tracking-tight text-balance md:text-8xl">
            {t("titulo")}
          </h2>
          <p className="max-w-md text-lg text-pretty text-muted-foreground">
            {t("texto")}
          </p>
        </div>
        <ListaCanais />
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Button asChild variant="vinho" size="cta">
            <a href={curriculo} download>
              <Download />
              {t("curriculo")}
            </a>
          </Button>
          <LinhaStatus />
        </div>
      </div>
    </section>
  )
}
