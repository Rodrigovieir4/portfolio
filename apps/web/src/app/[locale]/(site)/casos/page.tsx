import type { Metadata } from "next"

import { type Locale, cases, projects } from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { CasosMosaico } from "@/components/casos/casos-mosaico"
import { casosDoSite } from "@/components/casos/dados"
import { DesfoqueBorda } from "@/components/casos/desfoque-borda"
import { ORDEM } from "@/components/inicio/projetos"
import { alternativas } from "@/i18n/caminho"
import { routing } from "@/i18n/routing"

type Params = { locale: string }

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "casosPagina" })
  return {
    alternates: alternativas("/casos", { locale: locale as Locale }),
    description: t("descricao"),
    title: t("titulo"),
  }
}

/** Projetos com casos, na ordem da página de projetos, para o filtro. */
function projetosComCasos() {
  const posicao = (slug: string) =>
    ORDEM.includes(slug) ? ORDEM.indexOf(slug) : ORDEM.length
  return projects
    .map((p) => ({
      nome: p.name,
      slug: p.slug,
      total: cases.filter((caso) => caso.project === p.slug).length,
    }))
    .filter((p) => p.total > 0)
    .sort((a, b) => posicao(a.slug) - posicao(b.slug))
}

export default async function CasosPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations("casosPagina")

  return (
    <section className="mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40">
      <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
        {t("titulo")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
        {t("descricao")}
      </p>
      <CasosMosaico
        casos={casosDoSite(locale as Locale)}
        projetos={projetosComCasos()}
        rotulos={{ ler: t("ler"), todos: t("todos") }}
      />
      <DesfoqueBorda />
    </section>
  )
}
