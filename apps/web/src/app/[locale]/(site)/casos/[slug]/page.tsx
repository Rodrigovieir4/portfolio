import type { Metadata } from "next"

import {
  type Locale,
  caseBySlug,
  cases,
  t as traduzir,
} from "@portfolio/content"
import { setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { dadosDoCaso } from "@/components/casos/pagina/dados"
import { PaginaCaso } from "@/components/casos/pagina/pagina-caso"
import { alternativas } from "@/i18n/caminho"
import { routing } from "@/i18n/routing"

type Params = { locale: string; slug: string }

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    cases.map((caso) => ({ locale, slug: caso.slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const caso = caseBySlug(slug)
  if (!caso) return {}

  const title = traduzir(caso.title, locale as Locale)
  const description = traduzir(caso.summary, locale as Locale)
  return {
    alternates: alternativas("/casos/[slug]", {
      locale: locale as Locale,
      slug,
    }),
    description,
    openGraph: { description, title, type: "article" },
    title,
  }
}

export default async function CasoPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)

  const caso = caseBySlug(slug)
  if (!caso) notFound()

  const dados = await dadosDoCaso(locale as Locale, caso)
  return (
    <article className="mx-auto max-w-7xl px-4 pt-24 pb-24 lg:px-8">
      <PaginaCaso idioma={locale as Locale} {...dados} />
    </article>
  )
}
