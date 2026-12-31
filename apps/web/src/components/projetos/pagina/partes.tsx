"use client"

import { motion } from "motion/react"
import { type ReactNode } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import CountUp from "@/components/reactbits/count-up"

import { type RotulosMidia } from "./ampliada"

/*
 * Peças comuns às seções da página de cada projeto: os tipos do projeto
 * já traduzido, o rótulo em mono, o link de um projeto, a entrada em foco
 * e o número que conta.
 */

export interface Vizinho {
  capa?: string
  nome: string
  slug: string
}

/** O projeto já traduzido, pronto para as seções desenharem. */
export interface ProjetoPagina {
  aoVivo: boolean
  capa?: string
  casos: CasoCartao[]
  cliente: string
  descricao: string[]
  destaques: string[]
  fotos: string[]
  links: { codigo?: string; demo?: string; privado: boolean }
  mercados: string[]
  metricas: { rotulo: string; valor: string }[]
  nome: string
  papel: string
  periodo: string
  resumo: string
  slug: string
  stack: string[]
  status: string
  video?: string
  vizinhos: { anterior?: Vizinho; proximo?: Vizinho }
}

export interface RotulosPagina {
  anterior: string
  casos: string
  cliente: string
  codigo: string
  codigoPrivado: string
  destaques: string
  ler: string
  midia: RotulosMidia
  numeros: string
  papel: string
  proximo: string
  stack: string
  verNoAr: string
  /** "Voltar", o nome do ❯ do topo para o leitor de tela. */
  voltarCurto: string
}

export interface PropsPagina {
  idioma: "en" | "es" | "pt"
  projeto: ProjetoPagina
  rotulos: RotulosPagina
}

export const ROTULO =
  "font-mono text-xs tracking-widest text-muted-foreground uppercase"

export const linkProjeto = (slug: string) =>
  ({ params: { slug }, pathname: "/projetos/[slug]" }) as const

/** Sobe e aparece quando entra na tela (motion), uma vez só. */
export function Surgir({
  atraso = 0,
  children,
  className,
}: {
  atraso?: number
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ filter: "blur(6px)", opacity: 0, y: 24 }}
      whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      viewport={{ margin: "-10% 0px", once: true }}
      transition={{ delay: atraso, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Um número do projeto contando quando aparece (CountUp do React Bits). Só
 * conta quando é inteiro; "2,7 MB" ou "R$ 42k+" ficam como estão, porque o
 * CountUp escreve decimal com ponto.
 */
export function Numero({
  className,
  valor,
}: {
  className?: string
  valor: string
}) {
  const partes = /^(\D*?)(\d+)(\D*)$/.exec(valor)
  if (!partes) return <span className={className}>{valor}</span>
  const [, antes = "", numero = "0", depois = ""] = partes
  return (
    <CountUp
      to={Number(numero)}
      prefix={antes}
      suffix={depois}
      duration={1.6}
      easing="expo"
      className={className}
    />
  )
}
