import type { Metadata } from "next"

import {
  type Experience,
  type Locale,
  experiences,
  languages,
  LOCALE_META,
  profile,
  skillGroups,
  skillName,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"
import Image from "next/image"

import { Contato } from "@/components/inicio/contato"
import { AnimacaoReadme } from "@/components/sobre/animacao-readme"
import { CtaSobre } from "@/components/sobre/cta-sobre"
import { PainelMocks } from "@/components/sobre/painel-mocks"
import { alternativas } from "@/i18n/caminho"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { formatarMes, formatarPeriodo } from "@/lib/data"

/*
 * Página Sobre como um README aberto num terminal (escolha do Rodrigo entre
 * 8 opções, 03/12). A cara de arquivo fica na moldura e nos marcadores
 * (#, ##, ✓); o texto é normal, para quem não é da área ler sem esforço.
 */

type Params = { locale: string }
type Props = { locale: Locale }

const MARCA = "font-mono text-vinho-claro"
const H2 = "mt-12 mb-5 text-2xl font-semibold tracking-tight"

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

/** Abertura do arquivo: nome, cargo, texto e a nota sobre IA. */
async function Abertura({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const ia = (await getTranslations("inicio.sobre"))("ia")

  return (
    <div className="flex flex-col gap-5">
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
        className="border-l-2 border-vinho-claro pl-4 text-lg text-muted-foreground"
      >
        {t("cargo")}
      </p>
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
      <p
        data-mov="subir"
        data-md="texto"
        className="text-lg text-pretty text-vinho-claro"
      >
        {ia}{" "}
        <Link
          href={{
            params: { slug: "programo-com-ia-as-regras" },
            pathname: "/ideias/[slug]",
          }}
          className="font-mono text-sm whitespace-nowrap text-foreground underline underline-offset-4"
        >
          {t("lerIdeia")} →
        </Link>
      </p>
    </div>
  )
}

/** Os princípios como uma lista de tarefas marcadas. */
async function ComoTrabalho() {
  const t = await getTranslations("sobrePagina")
  const principios = t.raw("principios") as [string, string][]

  return (
    <section>
      <Titulo>{t("comoTrabalho")}</Titulo>
      <ul className="flex flex-col gap-3">
        {principios.map(([titulo, texto]) => (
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
              <span className="text-muted-foreground">{texto}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

type Rotulos = { emAndamento: string; hoje: string; locale: Locale }

/** "set/2025 – abr/2027 (em andamento)", ou "jul/2026 – hoje". */
function periodo(item: Experience, { emAndamento, hoje, locale }: Rotulos) {
  if (!item.end && item.expectedEnd) {
    const fim = formatarMes(item.expectedEnd, locale)
    return `${formatarMes(item.start, locale)} – ${fim} (${emAndamento})`
  }
  return formatarPeriodo({ fim: item.end, hoje, inicio: item.start }, locale)
}

/** A trajetória, do mais recente ao mais antigo. */
async function Trajetoria({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const lista = [...experiences].sort((a, b) => b.start.localeCompare(a.start))

  return (
    <section>
      <Titulo>{t("trajetoria")}</Titulo>
      <ol data-md="trajetoria" className="relative flex flex-col">
        {lista.map((item) => (
          <li
            key={item.id}
            data-mov="subir"
            data-md="marco"
            className="grid gap-1 border-t border-border py-5 md:grid-cols-[11rem_1fr] md:gap-6"
          >
            {/* Mês e ano, como na home e no currículo (pedido de 29/12). */}
            <span data-md="data" className="font-mono text-sm text-vinho-claro">
              {periodo(item, {
                emAndamento: t("emAndamento"),
                hoje: t("hoje"),
                locale,
              })}
            </span>
            <span className="flex flex-col gap-1">
              <strong className="text-lg">{traduzir(item.role, locale)}</strong>
              <span className="text-muted-foreground">
                {traduzir(item.organization, locale)}
              </span>
              <span className="text-sm text-pretty text-muted-foreground">
                {traduzir(item.summary, locale)}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Coluna lateral: retrato, as ferramentas por área e os idiomas. */
async function Lateral({ locale }: Props) {
  const t = await getTranslations("sobrePagina")

  return (
    <aside className="flex flex-col">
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
        className="aspect-4/5 w-full rounded-xl object-cover object-top"
      />
      <Titulo>{t("stack")}</Titulo>
      <dl className="flex flex-col gap-4">
        {skillGroups.map((grupo) => (
          <div key={grupo.id} data-mov="subir" data-md="item">
            <dt className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
              {traduzir(grupo.label, locale)}
            </dt>
            <dd data-md="skills" className="mt-1 text-pretty">
              {grupo.skills.map((skill) => skillName(skill, locale)).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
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
          <div className="grid gap-12 p-6 md:p-10 lg:grid-cols-[1fr_340px] lg:gap-16">
            <div>
              <Abertura locale={idioma} />
              <ComoTrabalho />
              <Trajetoria locale={idioma} />
            </div>
            <Lateral locale={idioma} />
          </div>
        </div>
      </section>
      {/* README animado (escolhido em 29/12); o CTA ainda em mocks: ?mocks. */}
      <AnimacaoReadme />
      <PainelMocks />
      <CtaSobre>
        <Contato />
      </CtaSobre>
    </>
  )
}
