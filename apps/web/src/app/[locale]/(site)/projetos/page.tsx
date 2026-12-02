import type { Metadata } from "next"

import { type Locale, cases, projects, t as traduzir } from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { Comando } from "@/components/inicio/comando"
import { ORDEM } from "@/components/inicio/projetos"
import {
  type ItemProjeto,
  ListaProjetos,
} from "@/components/projetos/lista-projetos"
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
  const t = await getTranslations({ locale, namespace: "projetosPagina" })
  return {
    alternates: alternativas("/projetos", { locale: locale as Locale }),
    description: t("descricao"),
    title: t("titulo"),
  }
}

/** Os melhores primeiro, na ordem da vitrine do início; o resto depois. */
function posicao(slug: string) {
  const indice = ORDEM.indexOf(slug)
  return indice === -1 ? ORDEM.length : indice
}

export default async function ProjetosPage({
  params,
}: {
  params: Promise<Params>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const idioma = locale as Locale
  const t = await getTranslations("projetosPagina")
  const p = await getTranslations("projeto")
  const c = await getTranslations("inicio.comandos")

  const itens: ItemProjeto[] = [...projects]
    .sort((a, b) => posicao(a.slug) - posicao(b.slug))
    .map((projeto) => ({
      capa: projeto.cover,
      casos: t("casos", {
        n: cases.filter((caso) => caso.project === projeto.slug).length,
      }),
      metricas: projeto.metrics.map((m) => ({
        rotulo: traduzir(m.label, idioma),
        valor: m.value,
      })),
      noAr: projeto.status === "live",
      nome: projeto.name,
      onde: [...projeto.markets, projeto.year].join(" · "),
      papel: traduzir(projeto.role, idioma),
      resumo: traduzir(projeto.summary, idioma),
      slug: projeto.slug,
      status: p(`status.${projeto.status}`),
      video: projeto.video,
    }))

  return (
    <div className="mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40">
      <Comando texto={c("projetos")} className="mb-4" />
      <h1
        data-mov="titulo"
        className="text-6xl font-semibold tracking-tight md:text-8xl"
      >
        {t("titulo")}
      </h1>
      <p
        data-mov="abertura"
        className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground"
      >
        {t("descricao")}
      </p>
      <ListaProjetos
        itens={itens}
        rotulos={{ emBreve: p("emBreve"), ver: t("ver") }}
      />
    </div>
  )
}
