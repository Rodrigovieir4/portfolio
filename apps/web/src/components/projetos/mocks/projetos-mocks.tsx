import {
  type Locale,
  type Project,
  cases,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { Comando } from "@/components/inicio/comando"
import { Link } from "@/i18n/navigation"

import { Dividida, Leque, Seletor, Trilho } from "./estilos-cliente"
import { Acordeao, Pilha, Tabela, Terminal } from "./estilos-servidor"
import { type Estilo, type ProjetoMock, ESTILOS } from "./tipos"

// Os melhores primeiro, como na home (pedido do Rodrigo, 01/12).
const ORDEM = [
  "cs2-cortex",
  "esplendido",
  "db-store",
  "daisy",
  "db-connect",
  "memoreba",
  "elos-imobiliaria",
]

// shortcut: fotos tiradas dos vídeos dos projetos, numa pasta fora do git
// (ELOS e DB Connect dependem de autorização); só para escolher o estilo.
function fotos(projeto: Project) {
  if (projeto.gallery.length > 0) return projeto.gallery
  return [1, 2, 3].map((n) => `/mocks-projetos/${projeto.slug}/0${n}.webp`)
}

async function paraMock(locale: Locale): Promise<ProjetoMock[]> {
  const t = await getTranslations("projeto")
  const ordenados = [...projects].sort(
    (a, b) => ORDEM.indexOf(a.slug) - ORDEM.indexOf(b.slug),
  )
  return ordenados.map((p) => ({
    ano: p.year,
    casos: cases.filter((c) => c.project === p.slug).length,
    engajamento: t(`engagement.${p.engagement}`),
    fotos: fotos(p),
    mercados: p.markets,
    metricas: p.metrics.map((m) => ({
      rotulo: traduzir(m.label, locale),
      valor: m.value,
    })),
    nome: p.name,
    papel: traduzir(p.role, locale),
    resumo: traduzir(p.summary, locale),
    slug: p.slug,
    stack: p.stack,
    status: t(`status.${p.status}`),
  }))
}

const COMPONENTES = {
  acordeao: Acordeao,
  dividida: Dividida,
  leque: Leque,
  pilha: Pilha,
  seletor: Seletor,
  tabela: Tabela,
  terminal: Terminal,
  trilho: Trilho,
} satisfies Record<Estilo, unknown>

export function eEstilo(valor: unknown): valor is Estilo {
  return ESTILOS.includes(valor as Estilo)
}

/** A página no estilo pedido, com a barra para trocar entre os oito. */
export async function ProjetosMocks({
  estilo,
  locale,
}: {
  estilo: Estilo
  locale: Locale
}) {
  const Componente = COMPONENTES[estilo]
  const t = await getTranslations("projetosPagina")
  const c = await getTranslations("inicio.comandos")
  const cabecalho = (
    <header>
      <Comando texto={c("projetos")} className="mb-4" />
      <h1 className="text-6xl font-semibold tracking-tight md:text-8xl">
        {t("titulo")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
        {t("descricao")}
      </p>
    </header>
  )
  return (
    <>
      <Componente cabecalho={cabecalho} projetos={await paraMock(locale)} />
      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-border bg-card/90 p-1 font-mono text-xs backdrop-blur">
        {ESTILOS.map((e, i) => (
          <Link
            key={e}
            href={{ pathname: "/projetos", query: { estilo: e } }}
            className={`rounded-full px-3 py-2 ${e === estilo ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            {i + 1}. {e}
          </Link>
        ))}
      </nav>
    </>
  )
}
