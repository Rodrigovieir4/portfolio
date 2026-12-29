"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot } from "@portfolio/ui"
import { useLocale, useTranslations } from "next-intl"
import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/* Peças do CTA do Sobre: o currículo no idioma e a linha de status. */

export function useCurriculo() {
  return traduzir(profile.resumeUrl, useLocale() as Locale)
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

/** Disponível e a hora agora em São Paulo, numa linha só. */
export function LinhaStatus({ className }: { className?: string }) {
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const horaLocal = useTranslations("sobrePagina.cta")("horaLocal")
  const hora = useHoraSaoPaulo()
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        <StatusDot />
        {disponivel}
      </span>
      <span aria-hidden className="max-sm:hidden">
        ·
      </span>
      <span>
        {horaLocal} <span className="text-foreground tabular-nums">{hora}</span>
      </span>
    </p>
  )
}
