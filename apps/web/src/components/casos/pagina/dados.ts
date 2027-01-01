import {
  type Case,
  type Locale,
  projectBySlug,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { casosDoSite } from "@/components/casos/dados"

import type { CasoDaPagina, RotulosCaso } from "./partes"

/** Os rótulos da página de caso, já traduzidos. */
async function rotulosDoCaso(): Promise<RotulosCaso> {
  const t = await getTranslations("caso")
  const p = await getTranslations("projeto")
  return {
    anterior: t("anterior"),
    decisao: t("decisao"),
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
    proximo: t("proximo"),
    resultado: t("resultado"),
    verPost: t("verPost"),
    voltarCurto: p("voltarCurto"),
  }
}

/** O caso traduzido, com o projeto e os vizinhos. */
async function casoDaPagina(locale: Locale, caso: Case): Promise<CasoDaPagina> {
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
    licoes: traduzir(caso.lessons, locale),
    linkedin: caso.linkedinUrl,
    metricas: caso.metrics.map((m) => ({
      rotulo: traduzir(m.label, locale),
      valor: m.value,
    })),
    problema: traduzir(caso.problem, locale),
    projeto: {
      fotos: projeto?.frames ?? projeto?.gallery ?? [],
      nome: projeto?.name ?? caso.project,
      slug: caso.project,
    },
    resultado: traduzir(caso.outcome, locale),
    resumo: traduzir(caso.summary, locale),
    slug: caso.slug,
    stack: caso.stack,
    titulo: traduzir(caso.title, locale),
    total: todos.length,
    video: caso.video,
    // A fila dá a volta (pedido, 01/01): o anterior do primeiro é o último,
    // e o próximo do último é o primeiro.
    vizinhos:
      indice < 0 || todos.length < 2
        ? {}
        : {
            anterior: todos.at(indice - 1),
            proximo: todos[(indice + 1) % todos.length],
          },
  }
}

/** O caso e os rótulos que a página de caso recebe. */
export async function dadosDoCaso(locale: Locale, caso: Case) {
  return {
    caso: await casoDaPagina(locale, caso),
    rotulos: await rotulosDoCaso(),
  }
}
