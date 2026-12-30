import type { Metadata } from "next"

import {
  type Locale,
  cases,
  projectBySlug,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { CartaoCaso } from "@/components/casos/cartao-caso"
import { CasosPaginados } from "@/components/casos/casos-paginados"
import { DesfoqueBorda } from "@/components/casos/desfoque-borda"
import { CasosMocks } from "@/components/casos/mocks/casos-mocks"
import { type CasoMock } from "@/components/casos/mocks/partes"
import { ORDEM } from "@/components/inicio/projetos"
import { alternativas } from "@/i18n/caminho"
import { routing } from "@/i18n/routing"
import { formatarData } from "@/lib/data"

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

/**
 * Os casos já traduzidos, para os mocks de 30/12 (saem com a escolha). Cada
 * caso pega uma tela diferente da galeria do projeto, como no início.
 */
function casosDosMocks(idioma: Locale): CasoMock[] {
  const usados = new Map<string, number>()
  return cases.map((caso) => {
    const projeto = projectBySlug(caso.project)
    const vez = usados.get(caso.project) ?? 0
    usados.set(caso.project, vez + 1)
    const galeria = projeto?.gallery ?? []
    return {
      data: formatarData(caso.addedAt, idioma),
      foto: galeria[vez % Math.max(galeria.length, 1)] ?? projeto?.cover,
      metricas: caso.metrics.map((m) => ({
        rotulo: traduzir(m.label, idioma),
        valor: m.value,
      })),
      projeto: projeto?.name ?? caso.project,
      projetoSlug: caso.project,
      resumo: traduzir(caso.summary, idioma),
      slug: caso.slug,
      titulo: traduzir(caso.title, idioma),
      video: caso.video,
    }
  })
}

/** Projetos com casos, na ordem da página de projetos. */
function projetosDosMocks() {
  const posicao = (slug: string) =>
    ORDEM.includes(slug) ? ORDEM.indexOf(slug) : ORDEM.length
  return projects
    .map((p) => ({
      capa: p.cover,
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
    <CasosMocks
      casos={casosDosMocks(locale as Locale)}
      projetos={projetosDosMocks()}
      rotulos={{
        descricao: t("descricao"),
        ler: t("ler"),
        titulo: t("titulo"),
        todos: t("todos"),
      }}
    >
      <section className="mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40">
        <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
          {t("titulo")}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
          {t("descricao")}
        </p>
        <CasosPaginados
          cartoes={cases.map((caso) => ({
            cartao: <CartaoCaso caso={caso} locale={locale as Locale} />,
            chave: caso.slug,
          }))}
          rotulos={{
            anterior: t("anterior"),
            pagina: t("pagina"),
            paginacao: t("paginacao"),
            proxima: t("proxima"),
          }}
        />
        <DesfoqueBorda />
      </section>
    </CasosMocks>
  )
}
