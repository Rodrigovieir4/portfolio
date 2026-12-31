import {
  type Case,
  type Locale,
  projectBySlug,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { casosDoSite } from "@/components/casos/dados"

import type { CasoMock, RotulosCasoMock } from "./partes"

/** Os rótulos da página de caso, já traduzidos, para os mocks. */
async function rotulosDoMock(): Promise<RotulosCasoMock> {
  const t = await getTranslations("caso")
  const p = await getTranslations("projeto")
  const c = await getTranslations("casosPagina")
  return {
    anterior: t("anterior"),
    casosDoProjeto: p("casos"),
    decisao: t("decisao"),
    ler: c("ler"),
    licoes: t("licoes"),
    midia: {
      ampliar: p("midia.ampliar"),
      anterior: p("midia.anterior"),
      galeria: p("midia.galeria"),
      legenda: p("midia.legenda"),
      proxima: p("midia.proxima"),
    },
    numeros: t("numeros"),
    problema: t("problema"),
    projeto: t("projeto"),
    proximo: t("proximo"),
    resultado: t("resultado"),
    stack: p("stack"),
    verNoAr: p("verNoAr"),
    verPost: t("verPost"),
    voltar: t("voltar"),
    voltarCurto: p("voltarCurto"),
  }
}

/** O caso traduzido para os mocks, com os vizinhos e os irmãos. */
async function casoDoMock(locale: Locale, caso: Case): Promise<CasoMock> {
  const p = await getTranslations("projeto")
  const todos = casosDoSite(locale)
  const indice = todos.findIndex((item) => item.slug === caso.slug)
  const cartao = todos[indice]
  const projeto = projectBySlug(caso.project)
  return {
    data: cartao?.data ?? caso.addedAt,
    dataIso: caso.addedAt,
    decisao: traduzir(caso.decision, locale),
    foto: cartao?.foto,
    indice: indice + 1,
    irmaos: todos.filter(
      (item) => item.projetoSlug === caso.project && item.slug !== caso.slug,
    ),
    licoes: traduzir(caso.lessons, locale),
    linkedin: caso.linkedinUrl,
    metricas: caso.metrics.map((m) => ({
      rotulo: traduzir(m.label, locale),
      valor: m.value,
    })),
    problema: traduzir(caso.problem, locale),
    projeto: {
      aoVivo: projeto?.status === "live",
      capa: projeto?.cover,
      fotos: projeto?.frames ?? projeto?.gallery ?? [],
      nome: projeto?.name ?? caso.project,
      site: projeto?.links.demo,
      slug: caso.project,
      status: projeto ? p(`status.${projeto.status}`) : "",
    },
    resultado: traduzir(caso.outcome, locale),
    resumo: traduzir(caso.summary, locale),
    slug: caso.slug,
    stack: caso.stack,
    titulo: traduzir(caso.title, locale),
    total: todos.length,
    video: caso.video,
    vizinhos: { anterior: todos[indice - 1], proximo: todos[indice + 1] },
  }
}

export async function dadosDoMock(locale: Locale, caso: Case) {
  return {
    caso: await casoDoMock(locale, caso),
    rotulos: await rotulosDoMock(),
  }
}
