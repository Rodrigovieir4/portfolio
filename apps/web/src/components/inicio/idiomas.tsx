"use client"

import { type Locale, LOCALES } from "@portfolio/content"
import { Globe } from "lucide-react"
import { MotionConfig } from "motion/react"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"

import { getPathname, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { PainelIdioma, useMockIdioma, VARIANTES } from "./idiomas-mocks"

/**
 * Os três idiomas, cada um com o endereço desta mesma página nele (o caminho
 * traduzido). Os links recarregam a página de propósito: o idioma novo chega
 * inteiro, com a abertura do início de novo.
 */
function useIdiomas() {
  const atual = useLocale() as Locale
  const pathname = usePathname()
  const params = useParams()
  const href = { params, pathname } as Parameters<typeof getPathname>[0]["href"]
  const itens = LOCALES.map((locale) => ({
    locale,
    url: getPathname({ href, locale }),
  }))
  return { atual, itens }
}

/** Os três idiomas lado a lado (menu do celular, onde não há hover). */
export function Idiomas() {
  const { atual, itens } = useIdiomas()
  return (
    <ul className="flex gap-3 font-mono text-xs uppercase">
      {itens.map(({ locale, url }) => (
        <li key={locale}>
          <a
            href={url}
            hrefLang={locale}
            aria-current={locale === atual ? "true" : undefined}
            className={cn(
              "text-muted-foreground transition-colors hover:text-foreground",
              locale === atual && "text-foreground",
            )}
          >
            {locale}
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * Troca de idioma do cabeçalho, escolhida pelo Rodrigo (29/11): só o idioma
 * atual à vista; com o mouse (ou o foco do teclado), os outros se abrem à
 * esquerda dele. O atual não sai do lugar e o globo fica sempre na ponta
 * esquerda (pedido de 30/12; antes os outros abriam à direita e empurravam
 * o atual).
 */
export function IdiomasExpande() {
  const { atual, itens } = useIdiomas()
  const rotulo = useTranslations("nav")("changeLanguage")
  // Mocks da animação (30/12): com `?idioma` na URL, troca pela escolhida.
  const mock = useMockIdioma()
  const Variante = mock ? VARIANTES[mock - 1] : undefined
  const painel = mock === null ? null : <PainelIdioma atual={mock} />
  if (Variante)
    return (
      <>
        {/* Quem pede menos movimento fica sem giro, deslize e salto. */}
        <MotionConfig reducedMotion="user">
          <Variante
            atual={atual}
            outros={itens.filter(({ locale }) => locale !== atual)}
            rotulo={rotulo}
          />
        </MotionConfig>
        {painel}
      </>
    )
  return (
    <>
      <div
        role="group"
        aria-label={rotulo}
        className="group/idioma flex items-center font-mono text-xs uppercase"
      >
        <Globe className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
        {itens
          .filter(({ locale }) => locale !== atual)
          .map(({ locale, url }) => (
            <a
              key={locale}
              href={url}
              hrefLang={locale}
              className="max-w-0 overflow-hidden text-muted-foreground opacity-0 transition-all duration-300 group-focus-within/idioma:mr-3 group-focus-within/idioma:max-w-8 group-focus-within/idioma:opacity-100 group-hover/idioma:mr-3 group-hover/idioma:max-w-8 group-hover/idioma:opacity-100 hover:text-vinho-claro"
            >
              {locale}
            </a>
          ))}
        <span className="text-foreground">{atual}</span>
      </div>
      {painel}
    </>
  )
}
