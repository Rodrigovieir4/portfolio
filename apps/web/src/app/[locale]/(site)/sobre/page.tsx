import type { Metadata } from "next"

import {
  type Locale,
  experiences,
  languages,
  profile,
  skillGroups,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations, setRequestLocale } from "next-intl/server"
import Image from "next/image"

import { Contato } from "@/components/inicio/contato"
import { alternativas } from "@/i18n/caminho"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"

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
  return {
    alternates: alternativas("/sobre", { locale: locale as Locale }),
    description: t("descricao"),
    title: t("rotulo"),
  }
}

/** Um título de seção com o "##" do markdown na frente. */
function Titulo({ children }: { children: string }) {
  return (
    <h2 data-mov="subir" className={H2}>
      <span aria-hidden className={MARCA}>
        ##{" "}
      </span>
      {children}
    </h2>
  )
}

/** A barra da janela: três pontos e o nome do arquivo. */
function Barra() {
  return (
    <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
      <span aria-hidden className="size-3 rounded-full bg-vinho-claro" />
      <span aria-hidden className="size-3 rounded-full bg-muted-foreground" />
      <span aria-hidden className="size-3 rounded-full bg-foreground/30" />
      <span className="ml-3 font-mono text-xs text-muted-foreground">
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
        className="text-5xl font-semibold tracking-tight text-balance md:text-6xl"
      >
        <span aria-hidden className={MARCA}>
          #{" "}
        </span>
        {profile.name}
      </h1>
      <p
        data-mov="abertura"
        className="border-l-2 border-vinho-claro pl-4 text-lg text-muted-foreground"
      >
        {t("cargo")}
      </p>
      {traduzir(profile.bio, locale).map((paragrafo) => (
        <p key={paragrafo} data-mov="subir" className="text-lg text-pretty">
          {paragrafo}
        </p>
      ))}
      <p data-mov="subir" className="text-lg text-pretty text-vinho-claro">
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
          <li key={titulo} data-mov="subir" className="flex gap-3 text-pretty">
            <span aria-hidden className={MARCA}>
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

/** A trajetória, do mais recente ao mais antigo. */
async function Trajetoria({ locale }: Props) {
  const t = await getTranslations("sobrePagina")
  const lista = [...experiences].sort((a, b) => b.start.localeCompare(a.start))

  return (
    <section>
      <Titulo>{t("trajetoria")}</Titulo>
      <ol className="flex flex-col">
        {lista.map((item) => (
          <li
            key={item.id}
            data-mov="subir"
            className="grid gap-1 border-t border-border py-5 md:grid-cols-[9rem_1fr] md:gap-6"
          >
            <span className="font-mono text-sm text-vinho-claro">
              {item.start.slice(0, 4)} – {item.end?.slice(0, 4) ?? t("hoje")}
            </span>
            <span className="flex flex-col gap-1">
              <strong className="text-lg">{traduzir(item.role, locale)}</strong>
              <span className="text-muted-foreground">{item.organization}</span>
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
        quality={90}
        priority
        sizes="(min-width: 1024px) 360px, 90vw"
        data-mov="retrato"
        className="aspect-4/5 w-full rounded-xl object-cover object-top"
      />
      <Titulo>{t("stack")}</Titulo>
      <dl className="flex flex-col gap-4">
        {skillGroups.map((grupo) => (
          <div key={grupo.id} data-mov="subir">
            <dt className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
              {traduzir(grupo.label, locale)}
            </dt>
            <dd className="mt-1 text-pretty">
              {grupo.skills.map((skill) => skill.name).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
      <Titulo>{t("idiomas")}</Titulo>
      <ul className="flex flex-col gap-2">
        {languages.map((idioma) => (
          <li key={idioma.code} className="flex justify-between gap-4">
            <span>{traduzir(idioma.name, locale)}</span>
            <span className="font-mono text-sm text-muted-foreground">
              {t(`niveis.${idioma.level}`)}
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
          className="overflow-hidden rounded-2xl border border-border bg-card"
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
      <Contato />
    </>
  )
}
