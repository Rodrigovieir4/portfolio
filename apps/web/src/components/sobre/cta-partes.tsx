"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import { Download } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import {
  type PointerEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { cn } from "@/lib/utils"

import { type Canal, alvo, CANAIS } from "../inicio/canais"

/* Peças comuns aos mocks do CTA do Sobre (cta-variantes e cta-feixe). */

export const SECAO = "mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-32"

export function useCurriculo() {
  return traduzir(profile.resumeUrl, useLocale() as Locale)
}

/** Copia um texto e lembra qual foi, por dois segundos. */
export function useCopiar() {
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
export function useHoraSaoPaulo() {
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
export function Pilulas() {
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

/** Cada bloco guarda onde está o mouse, para a luz segui-lo por dentro. */
export function useHolofote() {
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

export const BLOCO =
  "relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-foreground/25 before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(22rem_circle_at_var(--x,50%)_var(--y,50%),color-mix(in_oklch,var(--color-vinho-claro)_16%,transparent),transparent_65%)] before:opacity-0 before:transition-opacity before:duration-300 group-hover/bento:before:opacity-100"

/** Um canal num bloco do bento; o do e-mail copia o endereço ao clicar. */
export function BlocoCanal({
  altura = "min-h-36 md:min-h-52",
  canal,
}: {
  altura?: string
  canal: Canal
}) {
  const t = useTranslations("sobrePagina.cta")
  const { copiado, copiar } = useCopiar()
  const classe = cn(BLOCO, "group flex flex-col text-left", altura)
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
 * Texto que sobe no hover e dá lugar à cópia em vinho (o "rolar" dos sites
 * de estúdio). Precisa de um `group` no link em volta.
 */
export function TextoRolante({ children }: { children: string }) {
  const passo =
    "block transition-transform duration-500 ease-out motion-reduce:transition-none"
  return (
    <span className="relative block overflow-hidden">
      <span
        className={cn(
          passo,
          "group-hover:-translate-y-full group-focus-visible:-translate-y-full",
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          passo,
          "absolute inset-0 translate-y-full text-vinho-claro group-hover:translate-y-0 group-focus-visible:translate-y-0",
        )}
      >
        {children}
      </span>
    </span>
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

/** Os canais como links de texto que rolam, e o currículo em vinho. */
export function LinhaCanais() {
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  return (
    <div className="flex flex-col items-center gap-8">
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
        {CANAIS.map((canal) => (
          <li key={canal.platform}>
            <a
              data-marca={canal.platform}
              href={canal.url}
              {...alvo(canal)}
              className="group flex items-center gap-2.5 text-lg font-medium"
            >
              <canal.Icone className="size-4 text-muted-foreground transition-colors group-hover:cor-marca" />
              <TextoRolante>{canal.nome}</TextoRolante>
            </a>
          </li>
        ))}
      </ul>
      <Button asChild variant="vinho" size="cta">
        <a href={curriculo} download>
          <Download />
          {rotuloCv}
        </a>
      </Button>
    </div>
  )
}
