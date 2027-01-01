import { type CasoCartao } from "@/components/casos/cartao-caso"
import { type RotulosMidia } from "@/components/projetos/pagina/ampliada"

/*
 * Peças comuns às seções da página de cada caso: os tipos do caso já
 * traduzido e o que vem da página de projeto (rótulo em mono, link de
 * projeto, entrada em foco e número que conta).
 */

export {
  linkProjeto,
  Numero,
  ROTULO,
  Surgir,
} from "@/components/projetos/pagina/partes"

/** O projeto do caso, já traduzido. */
export interface ProjetoDoCaso {
  /** As telas do projeto (os quadros 16:10 quando há, senão a galeria). */
  fotos: string[]
  nome: string
  slug: string
}

/** O caso já traduzido, pronto para as seções desenharem. */
export interface CasoDaPagina {
  /** Data em que o caso entrou no site, já formatada. */
  data: string
  /** A mesma data em ISO, para o `<time>`. */
  dataIso: string
  decisao: string
  /** A tela do caso: a mesma do cartão em /casos e no início. */
  foto?: string
  /** Posição do caso na lista inteira (1 a `total`). */
  indice: number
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

export interface RotulosCaso {
  anterior: string
  decisao: string
  licoes: string
  midia: RotulosMidia
  numeros: string
  problema: string
  proximo: string
  resultado: string
  verPost: string
  /** "Voltar", para o leitor de tela num ❯ de volta. */
  voltarCurto: string
}

export interface PropsCaso {
  caso: CasoDaPagina
  idioma: "en" | "es" | "pt"
  rotulos: RotulosCaso
}
