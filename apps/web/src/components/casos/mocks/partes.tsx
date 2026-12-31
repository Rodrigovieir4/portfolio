import { type CasoCartao } from "@/components/casos/cartao-caso"
import { type RotulosMidia } from "@/components/projetos/pagina/ampliada"

/*
 * Peças comuns aos mocks da página de cada caso (31/12). Pedido do
 * Rodrigo: "vários mocks dessa página, de cada seção, pra eu escolher as
 * melhores de cada seção e montar uma página de casos bem legal". Saem
 * quando ele escolher.
 */

export {
  linkProjeto,
  Numero,
  ROTULO,
  Surgir,
} from "@/components/projetos/pagina/partes"

/** O projeto do caso, já traduzido. */
export interface ProjetoDoCaso {
  aoVivo: boolean
  capa?: string
  /** As telas do projeto (os quadros 16:10 quando há, senão a galeria). */
  fotos: string[]
  nome: string
  /** O endereço do site no ar, quando há. */
  site?: string
  slug: string
  status: string
}

/** O caso já traduzido, pronto para qualquer mock desenhar. */
export interface CasoMock {
  /** Data em que o caso entrou no site, já formatada. */
  data: string
  /** A mesma data em ISO, para o `<time>`. */
  dataIso: string
  decisao: string
  /** A tela do caso: a mesma do cartão em /casos e no início. */
  foto?: string
  /** Posição do caso na lista inteira (1 a `total`). */
  indice: number
  /** Os outros casos do mesmo projeto, no formato do cartão. */
  irmaos: CasoCartao[]
  licoes: string[]
  linkedin?: string
  metricas: { rotulo: string; valor: string }[]
  problema: string
  projeto: ProjetoDoCaso
  resultado: string
  resumo: string
  slug: string
  stack: string[]
  titulo: string
  total: number
  video?: string
  vizinhos: { anterior?: CasoCartao; proximo?: CasoCartao }
}

export interface RotulosCasoMock {
  anterior: string
  /** "Casos deste projeto". */
  casosDoProjeto: string
  decisao: string
  /** "Ler o caso". */
  ler: string
  licoes: string
  midia: RotulosMidia
  numeros: string
  problema: string
  /** "Projeto". */
  projeto: string
  proximo: string
  resultado: string
  stack: string
  verNoAr: string
  verPost: string
  /** "Todos os casos". */
  voltar: string
  /** "Voltar", para o leitor de tela num ❯ de volta. */
  voltarCurto: string
}

export interface PropsMock {
  caso: CasoMock
  idioma: "en" | "es" | "pt"
  rotulos: RotulosCasoMock
}
