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

import { Comando } from "./comando"

/*
 * Seis projetos no ar, para fechar a grade de três colunas. O CS2 Cortex abre
 * a grade (pedido do Rodrigo, 27/11: o mais bem produzido).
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

/**
 * Um projeto da vitrine: a arte do projeto em cima (com o mouse nela, roda o
 * vídeo de apresentação, como na lista de projetos) e o texto embaixo. As
 * artes são 16:9, então os seis cartões têm o mesmo tamanho; o CS2 Cortex
 * continua abrindo a grade.
 */
function CartaoProjeto({
  emBreve,
  locale,
  projeto,
}: {
  emBreve: string
  locale: Locale
  projeto: Project
}) {
  return (
    <li data-mov="subir">
      <Card
        asChild
        variant="contorno"
        className="h-full gap-0 overflow-hidden bg-transparent p-0"
      >
        <Link
          href={{
            params: { slug: projeto.slug },
            pathname: "/projetos/[slug]",
          }}
        >
          <BannerProjeto
            capa={projeto.cover}
            className="rounded-none border-0 border-b"
            emBreve={emBreve}
            sizes="(min-width: 768px) 28rem, 100vw"
            video={projeto.video}
          />
          <span className="flex flex-1 flex-col justify-end gap-3 p-6">
            <span className="text-3xl font-semibold tracking-tight">
              {projeto.name} →
            </span>
            <span className="max-w-md text-sm text-pretty text-muted-foreground">
              {traduzir(projeto.summary, locale)}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {projeto.stack.slice(0, 3).join(" · ")}
            </span>
          </span>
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
        {VITRINE.map((projeto) => (
          <CartaoProjeto
            key={projeto.slug}
            emBreve={p("emBreve")}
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
