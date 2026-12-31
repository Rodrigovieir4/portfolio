import {
  type Locale,
  type Project,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { casosDoSite } from "@/components/casos/dados"
import { formatarPeriodo } from "@/lib/data"

import type { ProjetoMock, RotulosProjetoMock } from "./partes"

/** Os rótulos da página de projeto, já traduzidos, para os mocks. */
async function rotulosDoMock(): Promise<RotulosProjetoMock> {
  const t = await getTranslations("projeto")
  const c = await getTranslations("casosPagina")
  const chaves = [
    "anterior",
    "casos",
    "cliente",
    "codigo",
    "codigoPrivado",
    "destaques",
    "numeros",
    "papel",
    "proximo",
    "stack",
    "verNoAr",
    "voltar",
    "voltarCurto",
  ] as const
  return {
    ...(Object.fromEntries(chaves.map((k) => [k, t(k)])) as Record<
      (typeof chaves)[number],
      string
    >),
    ler: c("ler"),
    midia: {
      ampliar: t("midia.ampliar"),
      anterior: t("midia.anterior"),
      emBreve: t("emBreve"),
      galeria: t("midia.galeria"),
      legenda: t("midia.legenda"),
      proxima: t("midia.proxima"),
    },
  }
}

/** O projeto traduzido para os mocks, com os mesmos dados da página atual. */
async function projetoDoMock(
  locale: Locale,
  projeto: Project,
): Promise<ProjetoMock> {
  const t = await getTranslations("projeto")
  const indice = projects.findIndex((item) => item.slug === projeto.slug)
  const vizinho = (p?: Project) =>
    p ? { capa: p.cover, nome: p.name, slug: p.slug } : undefined
  return {
    aoVivo: projeto.status === "live",
    capa: projeto.cover,
    casos: casosDoSite(locale).filter((c) => c.projetoSlug === projeto.slug),
    cliente: [projeto.client, t(`engagement.${projeto.engagement}`)]
      .filter(Boolean)
      .join(" · "),
    descricao: traduzir(projeto.description, locale),
    destaques: traduzir(projeto.highlights, locale),
    fotos: projeto.frames ?? projeto.gallery,
    links: {
      codigo: projeto.links.repo,
      demo: projeto.links.demo,
      privado: projeto.codeVisibility === "private",
    },
    mercados: projeto.markets,
    metricas: projeto.metrics.map((m) => ({
      rotulo: traduzir(m.label, locale),
      valor: m.value,
    })),
    nome: projeto.name,
    papel: traduzir(projeto.role, locale),
    periodo: projeto.start
      ? formatarPeriodo(
          { fim: projeto.end, hoje: t("hoje"), inicio: projeto.start },
          locale,
        )
      : String(projeto.year),
    resumo: traduzir(projeto.summary, locale),
    slug: projeto.slug,
    stack: projeto.stack,
    status: t(`status.${projeto.status}`),
    video: projeto.presentation,
    vizinhos: {
      anterior: vizinho(projects[indice - 1]),
      proximo: vizinho(projects[indice + 1]),
    },
  }
}

export async function dadosDoMock(locale: Locale, projeto: Project) {
  return {
    projeto: await projetoDoMock(locale, projeto),
    rotulos: await rotulosDoMock(),
  }
}
