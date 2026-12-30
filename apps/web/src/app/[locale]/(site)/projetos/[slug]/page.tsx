import type { Metadata } from "next"

import {
  type Locale,
  projectBySlug,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { dadosDoMock } from "@/components/projetos/mocks/dados"
import { ProjetoMocks } from "@/components/projetos/mocks/projeto-mocks"
import { ProjetoDetalhe } from "@/components/projetos/projeto-detalhe"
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

  // Mocks da página (30/12): com `?mock` na URL, troca pela versão escolhida.
  const dados = await dadosDoMock(locale as Locale, projeto)
  return (
    <ProjetoMocks idioma={locale as Locale} {...dados}>
      <ProjetoDetalhe locale={locale as Locale} projeto={projeto} />
    </ProjetoMocks>
  )
}
