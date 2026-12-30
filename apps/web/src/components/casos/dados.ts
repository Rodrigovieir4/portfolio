import {
  type Locale,
  cases,
  projectBySlug,
  t as traduzir,
} from "@portfolio/content"

import { formatarData } from "@/lib/data"

import { type CasoCartao } from "./cartao-caso"

/**
 * Todos os casos já traduzidos para o cartão. Cada caso pega uma tela
 * diferente da galeria do projeto (como no início), para a página não
 * repetir a foto; sem galeria, fica a arte do projeto. A conta corre na
 * lista inteira, então o caso tem a mesma foto em /casos e no projeto.
 */
export function casosDoSite(idioma: Locale): CasoCartao[] {
  const usados = new Map<string, number>()
  return cases.map((caso) => {
    const projeto = projectBySlug(caso.project)
    const vez = usados.get(caso.project) ?? 0
    usados.set(caso.project, vez + 1)
    const galeria = projeto?.gallery ?? []
    return {
      data: formatarData(caso.addedAt, idioma),
      foto: galeria[vez % Math.max(galeria.length, 1)] ?? projeto?.cover,
      metricas: caso.metrics.map((m) => ({
        rotulo: traduzir(m.label, idioma),
        valor: m.value,
      })),
      projeto: projeto?.name ?? caso.project,
      projetoSlug: caso.project,
      resumo: traduzir(caso.summary, idioma),
      slug: caso.slug,
      titulo: traduzir(caso.title, idioma),
      video: caso.video,
    }
  })
}
