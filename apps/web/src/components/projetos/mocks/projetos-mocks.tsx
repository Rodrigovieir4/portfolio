/* eslint-disable better-tailwindcss/no-restricted-classes,
   no-restricted-syntax,
   max-lines-per-function -- prévia temporária dos estilos de /projetos
   (01/12); o escolhido entra com tokens e o resto sai */
import {
  type Locale,
  type Project,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"

import {
  Bento,
  Contato,
  Editorial,
  Janelas,
  Planta,
  Trilho,
  Vitrine,
} from "./estilos"
import { IndiceFlutuante } from "./indice-flutuante"
import { type Estilo, type ProjetoMock, ESTILOS } from "./tipos"

// shortcut: fotos tiradas dos vídeos dos projetos, numa pasta fora do git
// (ELOS e DB Connect dependem de autorização); só para escolher o estilo.
function fotos(projeto: Project) {
  if (projeto.gallery.length > 0) return projeto.gallery
  return [1, 2, 3].map((n) => `/mocks-projetos/${projeto.slug}/0${n}.webp`)
}

async function paraMock(locale: Locale): Promise<ProjetoMock[]> {
  const t = await getTranslations("projeto")
  return projects.map((p) => ({
    ano: p.year,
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
  bento: Bento,
  contato: Contato,
  editorial: Editorial,
  indice: IndiceFlutuante,
  janelas: Janelas,
  planta: Planta,
  trilho: Trilho,
  vitrine: Vitrine,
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
  return (
    <>
      <Componente projetos={await paraMock(locale)} />
      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-white/20 bg-black/80 p-1 font-mono text-xs backdrop-blur">
        {ESTILOS.map((e, i) => (
          <Link
            key={e}
            href={{ pathname: "/projetos", query: { estilo: e } }}
            className={`rounded-full px-3 py-2 ${e === estilo ? "bg-white text-black" : "text-white/70 hover:text-white"}`}
          >
            {i + 1}. {e}
          </Link>
        ))}
      </nav>
    </>
  )
}
