import {
  type Locale,
  type Project,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { Card } from "@portfolio/ui/components/card"
import { getLocale, getTranslations } from "next-intl/server"

import { BannerProjeto } from "@/components/projetos/banner-projeto"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Comando } from "./comando"

/*
 * Seis projetos no ar, para fechar a grade (um grande e cinco menores). O CS2
 * Cortex abre em destaque (pedido do Rodrigo, 27/11: o mais bem produzido).
 */
export const ORDEM = [
  "cs2-cortex",
  "esplendido",
  "db-store",
  "daisy",
  "db-connect",
  "memoreba",
]
const VITRINE = ORDEM.flatMap(
  (slug) => projects.find((p) => p.slug === slug) ?? [],
)

/** Faixa embaixo da arte: nome e stack; o resumo só no cartão grande. */
function FaixaTexto({
  destaque,
  locale,
  projeto,
}: {
  destaque: boolean
  locale: Locale
  projeto: Project
}) {
  return (
    <span
      className={cn(
        "flex flex-col gap-2 border-t border-border",
        destaque ? "p-6" : "px-5 py-4",
      )}
    >
      <span
        className={cn(
          "font-semibold tracking-tight transition-colors group-hover:text-vinho-claro",
          destaque ? "text-3xl" : "text-xl",
        )}
      >
        {projeto.name} →
      </span>
      {destaque ? (
        <span className="max-w-xl text-sm text-pretty text-muted-foreground">
          {traduzir(projeto.summary, locale)}
        </span>
      ) : null}
      <span className="font-mono text-xs text-muted-foreground">
        {projeto.stack.slice(0, 3).join(" · ")}
      </span>
    </span>
  )
}

/**
 * Um projeto da vitrine, no bento de sempre (um grande e cinco menores): a
 * arte ocupa o cartão, limpa, sem véu por cima (com o mouse nela, roda o
 * vídeo de apresentação, como na lista de projetos); o nome e a stack ficam
 * numa faixa embaixo, e o resumo só no cartão grande.
 */
function CartaoProjeto({
  emBreve,
  indice,
  locale,
  projeto,
}: {
  emBreve: string
  indice: number
  locale: Locale
  projeto: Project
}) {
  const destaque = indice === 0
  return (
    <li
      data-mov="subir"
      className={cn(destaque && "md:col-span-2 md:row-span-2")}
    >
      <Card
        asChild
        variant="contorno"
        className="group h-full gap-0 overflow-hidden bg-transparent p-0 transition-colors hover:border-foreground/30"
      >
        <Link
          href={{
            params: { slug: projeto.slug },
            pathname: "/projetos/[slug]",
          }}
        >
          <BannerProjeto
            capa={projeto.cover}
            className={cn(
              "rounded-none border-0",
              // O grande ocupa as duas linhas: a arte estica até o texto.
              destaque && "md:aspect-auto md:flex-1",
            )}
            emBreve={emBreve}
            sizes={
              destaque
                ? "(min-width: 768px) 56rem, 100vw"
                : "(min-width: 768px) 28rem, 100vw"
            }
            video={projeto.video}
          />
          <FaixaTexto destaque={destaque} locale={locale} projeto={projeto} />
        </Link>
      </Card>
    </li>
  )
}

export async function Projetos() {
  const t = await getTranslations("inicio.projetos")
  const c = await getTranslations("inicio.comandos")
  const p = await getTranslations("projeto")
  const locale = (await getLocale()) as Locale

  return (
    <section
      id="projetos"
      className="mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-32"
    >
      <Comando texto={c("projetos")} className="mb-4" />
      <h2
        data-mov="subir"
        className="text-5xl font-semibold tracking-tight md:text-6xl"
      >
        {t("titulo")}
      </h2>
      <ul className="mt-12 grid auto-rows-fr gap-4 md:grid-cols-3">
        {VITRINE.map((projeto, indice) => (
          <CartaoProjeto
            key={projeto.slug}
            emBreve={p("emBreve")}
            indice={indice}
            locale={locale}
            projeto={projeto}
          />
        ))}
      </ul>
      <Link
        href="/projetos"
        className="mt-8 inline-block font-mono text-sm underline underline-offset-4"
      >
        {t("verTodos")} →
      </Link>
    </section>
  )
}
