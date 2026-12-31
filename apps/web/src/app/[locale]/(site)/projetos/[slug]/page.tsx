import type { Metadata } from "next"

import {
  type Locale,
  projectBySlug,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { dadosDaPagina } from "@/components/projetos/pagina/dados"
import { PaginaProjeto } from "@/components/projetos/pagina/pagina-projeto"
import { alternativas } from "@/i18n/caminho"
import { routing } from "@/i18n/routing"

type Params = { locale: string; slug: string }

/** Gera as três traduções de cada projeto no build. */
export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({ locale, slug: project.slug })),
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const projeto = projectBySlug(slug)
  if (!projeto) return {}
  const resumo = traduzir(projeto.summary, locale as Locale)

  return {
    alternates: alternativas("/projetos/[slug]", {
      locale: locale as Locale,
      slug,
    }),
    description: resumo,
    openGraph: { description: resumo, title: projeto.name, type: "article" },
    title: projeto.name,
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const projeto = projectBySlug(slug)
  if (!projeto) notFound()

  const dados = await dadosDaPagina(locale as Locale, projeto)
  return (
    <article className="mx-auto max-w-7xl px-4 pt-24 pb-24 lg:px-8">
      <PaginaProjeto idioma={locale as Locale} {...dados} />
    </article>
  )
}
