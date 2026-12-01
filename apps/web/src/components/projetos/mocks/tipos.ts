import type { ReactNode } from "react"

/**
 * Prévia temporária de estilos para /projetos (?estilo=), pedida pelo Rodrigo
 * em 01/12: o visual do site (grafite, creme, vinho, Geist, comando de
 * terminal), mas com layout e componentes que nenhuma outra página usa. Sai
 * quando ele escolher.
 */
export interface ProjetoMock {
  ano: string
  casos: number
  engajamento: string
  fotos: string[]
  mercados: string[]
  metricas: { rotulo: string; valor: string }[]
  nome: string
  papel: string
  resumo: string
  slug: string
  stack: string[]
  status: string
}

export interface PropsEstilo {
  cabecalho: ReactNode
  projetos: ProjetoMock[]
}

export const ESTILOS = [
  "seletor",
  "pilha",
  "acordeao",
  "terminal",
  "trilho",
  "dividida",
  "leque",
  "tabela",
] as const

export type Estilo = (typeof ESTILOS)[number]

export const n2 = (i: number) => String(i + 1).padStart(2, "0")

export function hrefProjeto(slug: string) {
  return { params: { slug }, pathname: "/projetos/[slug]" as const }
}
