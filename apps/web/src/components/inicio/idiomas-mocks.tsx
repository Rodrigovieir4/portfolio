"use client"

import { type Locale, LOCALE_META, LOCALES } from "@portfolio/content"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@portfolio/ui/components/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@portfolio/ui/components/select"
import { Check, ChevronDown, Globe } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"
import { useSyncExternalStore } from "react"

import { getPathname, usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Idiomas } from "./idiomas"

/**
 * Opções de componente para a troca de idioma do cabeçalho, no lugar dos três
 * links soltos, para o Rodrigo escolher (28/11). Troca pelo endereço:
 * `?idioma=` links (a atual e padrão), menu, painel, selecao, nativo,
 * flutuante, expande ou alternar. Escolhida uma, as outras saem deste
 * arquivo. Todas levam a uma página nova de propósito, como os links: o
 * idioma novo chega inteiro.
 */
const OPCOES = [
  "links",
  "menu",
  "painel",
  "selecao",
  "nativo",
  "flutuante",
  "expande",
  "alternar",
] as const
type Opcao = (typeof OPCOES)[number]

const semAviso = () => () => {}
function opcaoDoEndereco(): Opcao {
  const pedida = new URLSearchParams(location.search).get("idioma")
  return OPCOES.find((nome) => nome === pedida) ?? "links"
}

interface Item {
  locale: Locale
  nome: string
  url: string
}
interface Props {
  atual: Locale
  itens: Item[]
  rotulo: string
}

const GATILHO =
  "flex items-center gap-1.5 font-mono text-xs text-muted-foreground uppercase outline-none transition-colors hover:text-foreground focus-visible:text-foreground data-[state=open]:text-foreground"

/** Os três idiomas, cada um com o endereço desta mesma página nele. */
function useIdiomas(): Omit<Props, "rotulo"> {
  const atual = useLocale() as Locale
  const pathname = usePathname()
  const params = useParams()
  const href = { params, pathname } as Parameters<typeof getPathname>[0]["href"]
  const itens = LOCALES.map((locale) => ({
    locale,
    nome: LOCALE_META[locale].label,
    url: getPathname({ href, locale }),
  }))
  return { atual, itens }
}

const ir = (itens: Item[], locale: string) => {
  const destino = itens.find((item) => item.locale === locale)
  if (destino) location.assign(destino.url)
}

/** Menu suspenso: globo e o idioma atual; abre a lista com os nomes. */
function Menu({ atual, itens, rotulo }: Props) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger aria-label={rotulo} className={GATILHO}>
        <Globe className="size-3.5" />
        {atual}
        <ChevronDown className="size-3" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {itens.map((item) => (
          <DropdownMenuItem key={item.locale} asChild>
            <a
              href={item.url}
              hrefLang={item.locale}
              className="flex items-center justify-between gap-6"
            >
              {item.nome}
              {item.locale === atual ? (
                <Check className="size-3.5 text-vinho-claro" />
              ) : null}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Painel: abre um quadro com título e os três idiomas lado a lado. */
function Painel({ atual, itens, rotulo }: Props) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger aria-label={rotulo} className={GATILHO}>
        <Globe className="size-3.5" />
        {atual}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-3">
        <DropdownMenuLabel className="px-0 pt-0 font-mono text-xs text-muted-foreground uppercase">
          {rotulo}
        </DropdownMenuLabel>
        <div className="grid grid-cols-3 gap-2">
          {itens.map((item) => (
            <DropdownMenuItem key={item.locale} asChild>
              <a
                href={item.url}
                hrefLang={item.locale}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-md border border-border px-3 py-2",
                  item.locale === atual && "border-vinho-claro",
                )}
              >
                <span className="font-mono text-sm uppercase">
                  {item.locale}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.nome}
                </span>
              </a>
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Seleção de formulário (Select): mostra o nome do idioma atual. */
function Selecao({ atual, itens, rotulo }: Props) {
  return (
    <Select value={atual} onValueChange={(locale) => ir(itens, locale)}>
      <SelectTrigger size="sm" aria-label={rotulo} className="text-xs">
        <Globe className="size-3.5 text-muted-foreground" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" position="popper">
        {itens.map((item) => (
          <SelectItem key={item.locale} value={item.locale}>
            {item.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** O seletor do próprio sistema: abre a lista nativa do navegador. */
function Nativo({ atual, itens, rotulo }: Props) {
  return (
    <label className={cn(GATILHO, "relative cursor-pointer")}>
      <Globe className="size-3.5" />
      <select
        aria-label={rotulo}
        value={atual}
        onChange={(evento) => ir(itens, evento.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-4 uppercase outline-none"
      >
        {itens.map((item) => (
          <option
            key={item.locale}
            value={item.locale}
            className="bg-background"
          >
            {item.locale}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-0 size-3" />
    </label>
  )
}

/** Cartão flutuante: só passar o mouse (ou focar) mostra a lista embaixo. */
function Flutuante({ atual, itens, rotulo }: Props) {
  return (
    <div className="group/idioma relative">
      <button type="button" aria-label={rotulo} className={GATILHO}>
        <Globe className="size-3.5" />
        {atual}
      </button>
      <div className="invisible absolute top-full right-0 pt-3 opacity-0 transition duration-200 group-focus-within/idioma:visible group-focus-within/idioma:opacity-100 group-hover/idioma:visible group-hover/idioma:opacity-100">
        <ul className="flex min-w-36 flex-col rounded-lg border border-border bg-background/90 p-1 text-sm backdrop-blur-xl">
          {itens.map((item) => (
            <li key={item.locale}>
              <a
                href={item.url}
                hrefLang={item.locale}
                className={cn(
                  "block rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground",
                  item.locale === atual && "text-vinho-claro",
                )}
              >
                {item.nome}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Só o atual à vista; com o mouse, os outros deslizam para o lado. */
function Expande({ atual, itens, rotulo }: Props) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="group/idioma flex items-center font-mono text-xs uppercase"
    >
      <span className="flex items-center gap-1.5 text-foreground">
        <Globe className="size-3.5 text-muted-foreground" />
        {atual}
      </span>
      {itens
        .filter((item) => item.locale !== atual)
        .map((item) => (
          <a
            key={item.locale}
            href={item.url}
            hrefLang={item.locale}
            className="max-w-0 overflow-hidden text-muted-foreground opacity-0 transition-all duration-300 group-focus-within/idioma:ml-3 group-focus-within/idioma:max-w-8 group-focus-within/idioma:opacity-100 group-hover/idioma:ml-3 group-hover/idioma:max-w-8 group-hover/idioma:opacity-100 hover:text-vinho-claro"
          >
            {item.locale}
          </a>
        ))}
    </div>
  )
}

/** Um botão só: mostra o atual e leva ao próximo idioma a cada clique. */
function Alternar({ atual, itens, rotulo }: Props) {
  const indice = itens.findIndex((item) => item.locale === atual)
  const proximo = itens[(indice + 1) % itens.length] ?? itens[0]
  if (!proximo) return null
  return (
    <a
      href={proximo.url}
      hrefLang={proximo.locale}
      aria-label={`${rotulo}: ${proximo.nome}`}
      className={GATILHO}
    >
      <Globe className="size-3.5" />
      {atual}
      <span className="text-muted-foreground/50">→ {proximo.locale}</span>
    </a>
  )
}

const COMPONENTES: Record<Opcao, (props: Props) => React.ReactNode> = {
  alternar: Alternar,
  expande: Expande,
  flutuante: Flutuante,
  links: () => <Idiomas />,
  menu: Menu,
  nativo: Nativo,
  painel: Painel,
  selecao: Selecao,
}

/** A troca de idioma do cabeçalho, na opção pedida pelo endereço. */
export function IdiomasCabecalho() {
  const opcao = useSyncExternalStore(
    semAviso,
    opcaoDoEndereco,
    () => "links" as const,
  )
  const rotulo = useTranslations("nav")("changeLanguage")
  const Componente = COMPONENTES[opcao]
  return <Componente rotulo={rotulo} {...useIdiomas()} />
}
