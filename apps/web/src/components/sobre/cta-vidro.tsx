"use client"

import { useTranslations } from "next-intl"
import dynamic from "next/dynamic"
import { useRef } from "react"

import { cn } from "@/lib/utils"

import { useNaTela, usePodeWebGL } from "./cena"
import { LinhaCanais, LinhaStatus } from "./cta-partes"

// O three só baixa quando a seção existe e a máquina aguenta.
const CenaVidro = dynamic(() => import("./vidro-cena"), { ssr: false })

/**
 * 4. Vidro: um ❯ de vidro grosso, em 3D, na frente do título e do laser. O
 * vidro refrata os dois e se inclina atrás do mouse. Sem WebGL (máquina
 * fraca, menos movimento), fica o título com o feixe parado atrás.
 */
export function Vidro() {
  const t = useTranslations("inicio.contato")
  const secao = useRef<HTMLElement>(null)
  const webgl = usePodeWebGL()
  const naTela = useNaTela(secao)
  return (
    <section ref={secao} className="relative pb-24 lg:pb-32">
      <div className="relative grid h-[72svh] min-h-112 place-items-center">
        {webgl ? (
          <div className="absolute inset-0">
            <CenaVidro ativa={naTela} titulo={t("titulo")} />
          </div>
        ) : (
          <span
            aria-hidden
            className="absolute inset-y-0 left-1/2 w-px bg-linear-to-b from-transparent via-vinho-claro to-transparent"
          />
        )}
        <h2
          className={cn(
            webgl
              ? "sr-only"
              : "relative px-4 text-center text-6xl font-semibold tracking-tight text-balance md:text-8xl",
          )}
        >
          {t("titulo")}
        </h2>
      </div>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-10 px-4 text-center">
        <p className="text-lg text-balance text-muted-foreground">
          {t("texto")}
        </p>
        <LinhaCanais />
        <LinhaStatus className="justify-center" />
      </div>
    </section>
  )
}
