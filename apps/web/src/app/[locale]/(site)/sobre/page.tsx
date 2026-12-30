import type { Metadata } from "next"

import {
  type Experience,
  type Locale,
  experiences,
  languages,
  LOCALE_META,
  profile,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"
import Image from "next/image"

import { AnimacaoReadme } from "@/components/sobre/animacao-readme"
import { CtaSobre } from "@/components/sobre/cta-sobre"
import { alternativas } from "@/i18n/caminho"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { formatarMes, formatarPeriodo } from "@/lib/data"

/*
 * Página Sobre como um README aberto num terminal (escolha do Rodrigo entre
 * 8 opções, 03/12). A cara de arquivo fica na moldura e nos marcadores
 * (#, ##, ✓); o texto é normal, para quem não é da área ler sem esforço.
 *
 * Ordem pedida por ele em 29/12. No computador: coluna principal (nome,
 * cargo, bio, O que procuro, Como trabalho, Experiência) e lateral (retrato,
 * Stack, Formação, Idiomas). A Experiência saiu da largura toda no mesmo
 * dia: deixava um vão embaixo do Como trabalho. No celular as colunas viram
 * `contents` e o `order` intercala: retrato logo depois do cargo,
 * Experiência antes da Stack.
 */

type Params = { locale: string }
type Props = { locale: Locale }

const MARCA = "font-mono text-vinho-claro"
const H2 = "mt-12 mb-5 text-2xl font-semibold tracking-tight"

// Onde cada princípio leva, na ordem de `sobrePagina.principios`.
const DESTINOS = [
  {
    params: { slug: "herdar-um-sistema-em-producao" },
    pathname: "/casos/[slug]",
  },
  { params: { slug: "o-webhook-que-respondia-ok" }, pathname: "/casos/[slug]" },
  { params: { slug: "90-ms-para-3-5-ms" }, pathname: "/casos/[slug]" },
  { params: { slug: "programo-com-ia-as-regras" }, pathname: "/ideias/[slug]" },
] as const

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "sobrePagina" })
  const alternates = alternativas("/sobre", { locale: locale as Locale })
  const description = t("descricao")
  // Os do layout são os da home; o openGraph não se mistura, é trocado.
  const title = `${t("rotulo")} · ${profile.shortName}`
  return {
    alternates,
    description,
    openGraph: {
      description,
      locale: LOCALE_META[locale as Locale].hreflang,
      siteName: profile.name,
      title,
      type: "profile",
      url: alternates.canonical,
    },
    title: t("rotulo"),
    twitter: { card: "summary_large_image", description, title },
  }
}

/** Um título de seção com o "##" do markdown na frente. */
function Titulo({ children }: { children: string }) {
  return (
    <h2 data-mov="subir" data-md="h2" className={H2}>
      <span aria-hidden data-md="marca" className={MARCA}>
        ##{" "}
      </span>
      <span data-md="h2-texto">{children}</span>
    </h2>
  )
}

/** A barra da janela: três pontos e o nome do arquivo. */
function Barra() {
  return (
    <div
      data-md="barra"
      className="flex items-center gap-2 border-b border-border px-5 py-3.5"
    >
      <span
        aria-hidden
        data-md="ponto"
        className="size-3 rounded-full bg-vinho-claro"
      />
      <span
        aria-hidden
        data-md="ponto"
        className="size-3 rounded-full bg-muted-foreground"
      />
      <span
        aria-hidden
        data-md="ponto"
        className="size-3 rounded-full bg-foreground/30"
      />
      <span
        data-md="arquivo"
        className="ml-3 font-mono text-xs text-muted-foreground"
      >
        ~/rodrigo-vieira/README.md
      </span>
    </div>
  )
}

/** Abertura do arquivo: nome e cargo. */
async function Cabecalho() {
  const t = await getTranslations("sobrePagina")

  return (
    <div className="order-1 flex flex-col gap-5">
      <h1
        data-mov="titulo"
        data-md="h1"
        className="text-5xl font-semibold tracking-tight text-balance md:text-6xl"
      >
        <span aria-hidden data-md="marca" className={MARCA}>
          #{" "}
        </span>
        <span data-md="h1-texto">{profile.name}</span>
      </h1>
      <p
        data-mov="abertura"
        data-md="texto"
        className="text-lg text-muted-foreground"
      >
        {t("cargo")}
      </p>
    </div>
  )
}

/** A bio, que sai como saída de terminal logo depois do cargo. */
function Bio({ locale }: Props) {
  return (
    <div className="order-3 mt-5 flex flex-col gap-5">
      {traduzir(profile.bio, locale).map((paragrafo) => (
        <p
          key={paragrafo}
          data-mov="subir"
          data-md="texto"
          className="text-lg text-pretty"
        >
          {paragrafo}
        </p>
      ))}
    </div>
  )
}

/** A vaga que ele busca, na cor de destaque. */
async function Procuro() {
  const t = await getTranslations("sobrePagina.procuro")

  return (
    <section className="order-4">
      <Titulo>{t("titulo")}</Titulo>
      <p
        data-mov="subir"
        data-md="texto"
        className="text-lg text-pretty text-vinho-claro"
      >
        {t("texto")}
      </p>
    </section>
  )
}

/** Os princípios como uma lista de tarefas marcadas, cada um com a prova. */
async function ComoTrabalho() {
  const t = await getTranslations("sobrePagina")
  const principios = t.raw("principios") as [string, string, string][]

  return (
    <section className="order-5">
      <Titulo>{t("comoTrabalho")}</Titulo>
      <ul className="flex flex-col gap-3">
        {principios.map(([titulo, texto, link], i) => (
          <li
            key={titulo}
            data-mov="subir"
            data-md="item"
            className="flex gap-3 text-pretty"
          >
            <span aria-hidden data-md="check" className={MARCA}>
              ✓
            </span>
            <span>
              <strong>{titulo}.</strong>{" "}
              <span className="text-muted-foreground">{texto}</span>{" "}
              {DESTINOS[i] && (
                <Link
                  href={DESTINOS[i]}
                  className="font-mono text-sm text-foreground underline underline-offset-4 transition-colors hover:text-vinho-claro"
                >
                  {link}&nbsp;→
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

type Rotulos = { emAndamento: string; hoje: string; locale: Locale }

/** "set/2025 – abr/2027, em andamento", ou "jul/2026 – hoje". */
function periodo(item: Experience, { emAndamento, hoje, locale }: Rotulos) {
  if (!item.end && item.expectedEnd) {
    const fim = formatarMes(item.expectedEnd, locale)
    return `${formatarMes(item.start, locale)} – ${fim}, ${emAndamento}`
  }
  return formatarPeriodo({ fim: item.end, hoje, inicio: item.start }, locale)
}

/** Trabalho e esporte, do mais recente ao mais antigo; o esporte sem texto. */
async function Experiencia({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const rotulos = { emAndamento: t("emAndamento"), hoje: t("hoje"), locale }

  return (
    <section className="order-6">
      <Titulo>{t("experiencia")}</Titulo>
      <ol className="relative flex flex-col">
        {experiences
          .filter((item) => item.kind !== "education")
          .map((item) => (
            <li
              key={item.id}
              data-mov="subir"
              data-md="marco"
              className="grid gap-1 border-t border-border py-5 md:grid-cols-[11rem_1fr] md:gap-6"
            >
              {/* Mês e ano, como na home e no currículo (pedido de 29/12). */}
              <span
                data-md="data"
                className="font-mono text-sm text-vinho-claro"
              >
                {periodo(item, rotulos)}
              </span>
              <span className="flex flex-col gap-1">
                <strong className="text-lg">
                  {traduzir(item.role, locale)}
                </strong>
                <span className="text-muted-foreground">
                  {traduzir(item.organization, locale)}
                </span>
                {item.kind === "work" && (
                  <span className="text-sm text-pretty text-muted-foreground">
                    {traduzir(item.summary, locale)}
                  </span>
                )}
              </span>
            </li>
          ))}
      </ol>
    </section>
  )
}

/** Os dois cursos, com o período no mesmo formato da experiência. */
async function Formacao({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const rotulos = { emAndamento: t("emAndamento"), hoje: t("hoje"), locale }

  return (
    <section className="order-8">
      <Titulo>{t("formacao")}</Titulo>
      <ul className="flex flex-col gap-4">
        {experiences
          .filter((item) => item.kind === "education")
          .map((item) => (
            <li key={item.id} data-md="item" className="flex flex-col gap-1">
              <strong>{traduzir(item.role, locale)}</strong>
              <span className="text-muted-foreground">
                {traduzir(item.organization, locale)}
              </span>
              <span className="font-mono text-sm text-vinho-claro">
                {periodo(item, rotulos)}
              </span>
            </li>
          ))}
      </ul>
    </section>
  )
}

/** Coluna lateral: retrato, stack por área, formação e idiomas. */
async function Lateral({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const grupos = t.raw("stackGrupos") as [string, string][]

  return (
    <aside className="contents lg:flex lg:flex-col">
      <Image
        src="/images/retrato-sobre.webp"
        alt={t("retratoAlt")}
        width={1792}
        height={2400}
        quality={92}
        priority
        sizes="(min-width: 1024px) 360px, 90vw"
        data-mov="retrato"
        data-md="retrato"
        className="order-2 mt-8 aspect-4/5 w-full rounded-xl object-cover object-top lg:mt-0"
      />
      <section className="order-7">
        <Titulo>{t("stack")}</Titulo>
        <dl className="flex flex-col gap-4">
          {grupos.map(([grupo, itens]) => (
            <div key={grupo} data-mov="subir" data-md="item">
              <dt className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                {grupo}
              </dt>
              <dd data-md="skills" className="mt-1 text-pretty">
                {itens}
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <Formacao locale={locale} />
      <section className="order-9">
        <Titulo>{t("idiomas")}</Titulo>
        <ul className="flex flex-col gap-2">
          {languages.map((idioma) => (
            <li
              key={idioma.code}
              data-md="item"
              className="flex justify-between gap-4"
            >
              <span>{traduzir(idioma.name, locale)}</span>
              <span className="font-mono text-sm text-muted-foreground">
                {t(`niveis.${idioma.level}`)}
                {idioma.cefr ? ` (${idioma.cefr})` : ""}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

export default async function SobrePage({
  params,
}: {
  params: Promise<Params>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const idioma = locale as Locale

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-32 pb-20 lg:px-8 lg:pt-40">
        <div
          data-mov="abertura"
          data-md="janela"
          className="relative overflow-hidden rounded-2xl border border-border bg-card"
        >
          <Barra />
          <div className="flex flex-col p-6 md:p-10 lg:grid lg:grid-cols-[1fr_340px] lg:gap-x-16">
            <div className="contents lg:block">
              <Cabecalho />
              <Bio locale={idioma} />
              <Procuro />
              <ComoTrabalho />
              <Experiencia locale={idioma} />
            </div>
            <Lateral locale={idioma} />
          </div>
        </div>
      </section>
      {/* README animado e o CTA da seda, escolhidos por ele em 29/12. */}
      <AnimacaoReadme />
      <CtaSobre />
    </>
  )
}
