"use client"

import { type Locale, LOCALES } from "@portfolio/content"
import { Globe } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"

import { getPathname, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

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

/** Mouse em cima ou foco do teclado dentro: abre. */
const ABERTO = "group-hover/idioma:w-[11ch] group-focus-within/idioma:w-[11ch]"
const CURSOR =
  "group-hover/idioma:cursor-terminal group-hover/idioma:opacity-100 group-focus-within/idioma:cursor-terminal group-focus-within/idioma:opacity-100"

/**
 * Troca de idioma do cabeçalho, escolhida pelo Rodrigo (29/11): só o idioma
 * atual à vista; com o mouse (ou o foco do teclado), os outros se abrem à
 * esquerda dele. O atual não sai do lugar e o globo fica sempre na ponta
 * esquerda (pedido de 30/12). A animação é a "terminal", escolhida entre 5
 * mocks (30/12): os outros se digitam a partir do atual, um caractere por
 * degrau, separados por barras vinho, com o cursor de bloco da marca.
 */
export function IdiomasExpande() {
  const { atual, itens } = useIdiomas()
  const rotulo = useTranslations("nav")("changeLanguage")
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="group/idioma relative flex items-center font-mono text-xs uppercase"
    >
      <Globe className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
      {/* Colado à direita, cada degrau é um caractere (1ch na fonte mono):
          "EN / ES / " tem 10, que surgem um a um a partir do atual; o 1ch a
          mais dá lugar ao anel de foco.
          shortcut: 11ch e steps(11) contam 2 outros idiomas; com um quarto
          idioma, recalcular. */}
      <div
        className={cn(
          "-my-1.5 flex w-0 justify-end overflow-hidden py-1.5 transition-[width] duration-300 [transition-timing-function:steps(11)]",
          ABERTO,
        )}
      >
        {itens
          .filter(({ locale }) => locale !== atual)
          .map(({ locale, url }) => (
            <span key={locale} className="flex shrink-0">
              <a
                href={url}
                hrefLang={locale}
                className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline hover:decoration-vinho-claro"
              >
                {locale}
              </a>
              <span aria-hidden className="whitespace-pre text-vinho-claro">
                {" / "}
              </span>
            </span>
          ))}
      </div>
      <span className="text-foreground">{atual}</span>
      {/* Fora do fluxo, para o fechado não guardar espaço; pisca como o da
          marca: quatro vezes e fica aceso. */}
      <span
        aria-hidden
        className={cn(
          "absolute left-full ml-1 h-3.5 w-1.5 bg-vinho-claro opacity-0 transition-opacity",
          CURSOR,
        )}
      />
    </div>
  )
}
