"use client"

import { ArrowRight } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type CasoDaPagina, type PropsCaso, linkProjeto } from "./partes"

/*
 * Peças do topo: o link do projeto, a data, a posição na lista e o post
 * do LinkedIn.
 */

type Caso = Pick<PropsCaso, "caso">

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** "03/23": a posição do caso na lista inteira. */
export const posicao = (caso: CasoDaPagina) =>
  `${doisDigitos(caso.indice)}/${doisDigitos(caso.total)}`

/**
 * O tamanho do título: os títulos são frases (14 a 47 letras), então o
 * longo desce um degrau para o topo e a mídia caberem na primeira tela.
 */
export const comprimento = (titulo: string) => {
  if (titulo.length <= 22) return "curto"
  return titulo.length <= 32 ? "medio" : "longo"
}

/** O projeto do caso, com a seta que anda no hover. */
export function LinkDoProjeto({
  caso,
  className,
}: Caso & { className?: string }) {
  return (
    <Link
      href={linkProjeto(caso.projeto.slug)}
      className={cn(
        "group/projeto inline-flex items-center gap-1.5 transition-colors duration-300 hover:text-vinho-claro focus-visible:text-vinho-claro",
        className,
      )}
    >
      {caso.projeto.nome}
      <ArrowRight
        aria-hidden
        strokeWidth={1.5}
        className="size-3.5 transition-transform duration-300 ease-out-expo group-hover/projeto:translate-x-0.5 group-focus-visible/projeto:translate-x-0.5"
      />
    </Link>
  )
}

/** A data do caso, no `<time>`. */
export function Data({ caso, className }: Caso & { className?: string }) {
  return (
    <time dateTime={caso.dataIso} className={className}>
      {caso.data}
    </time>
  )
}

/** O post do LinkedIn, quando há (hoje nenhum caso tem). */
export function LinkPost({
  caso,
  className,
  rotulos,
}: PropsCaso & { className?: string }) {
  if (!caso.linkedin) return null
  return (
    <a
      href={caso.linkedin}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "transition-colors duration-300 hover:text-foreground",
        className,
      )}
    >
      {rotulos.verPost} ↗
    </a>
  )
}
