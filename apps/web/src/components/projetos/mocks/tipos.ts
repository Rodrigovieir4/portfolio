/**
 * Prévia temporária de estilos para /projetos (?estilo=), pedida pelo Rodrigo
 * em 01/12 para escolher um visual próprio para a página. Sai quando ele
 * escolher.
 */
export interface ProjetoMock {
  ano: string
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

export const ESTILOS = [
  "editorial",
  "vitrine",
  "janelas",
  "bento",
  "indice",
  "trilho",
  "contato",
  "planta",
] as const

export type Estilo = (typeof ESTILOS)[number]
