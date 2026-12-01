import type { Metadata } from "next"

import { type Locale, cases } from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { CartaoCaso } from "@/components/casos/cartao-caso"
import { CasosPaginados } from "@/components/casos/casos-paginados"
import { DesfoqueBorda } from "@/components/casos/desfoque-borda"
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
  )
}
