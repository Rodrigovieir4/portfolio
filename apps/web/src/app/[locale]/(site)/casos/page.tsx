import type { Metadata } from "next"

import {
  type Case,
  type Locale,
  cases,
  projectBySlug,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { type CasoCartao, GradeCasos } from "@/components/casos/cartoes-mocks"
import { alternativas } from "@/i18n/caminho"
import { routing } from "@/i18n/routing"
import { formatarData } from "@/lib/data"

// shortcut: casos sem fotos do projeto (os da DB Store) usam fotos de outros
// projetos só para os mocks; trocar quando houver vídeo ou foto de cada caso.
const PROVISORIAS = projects.flatMap((projeto) => projeto.gallery)

/** O que o cartão precisa de um caso, já no idioma da página. */
function paraCartao(
  caso: Case,
  { indice, locale }: { indice: number; locale: Locale },
): CasoCartao {
  const galeria = projectBySlug(caso.project)?.gallery ?? []
  const metrica = caso.metrics[0]
  const desvio = (indice * 2) % Math.max(PROVISORIAS.length, 1)
  return {
    data: formatarData(caso.publishedAt, locale),
    fotos:
      galeria.length > 0
        ? galeria
        : [...PROVISORIAS.slice(desvio), ...PROVISORIAS.slice(0, desvio)],
    metrica: metrica
      ? { rotulo: traduzir(metrica.label, locale), valor: metrica.value }
      : undefined,
    resumo: traduzir(caso.summary, locale),
    slug: caso.slug,
    stack: caso.stack,
    titulo: traduzir(caso.title, locale),
  }
}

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
      <GradeCasos
        ler={t("ler")}
        casos={cases.map((caso, indice) =>
          paraCartao(caso, { indice, locale: locale as Locale }),
        )}
      />
    </section>
  )
}
