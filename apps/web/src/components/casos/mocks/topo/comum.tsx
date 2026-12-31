"use client"

import { ArrowRight } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { cn } from "@/lib/utils"

import { type CasoMock, type PropsMock, linkProjeto } from "../partes"

/*
 * Peças que os topos dos mocks dividem: o ❯ de volta, o link do projeto,
 * a stack, a data, a posição na lista e o post do LinkedIn.
 */

type Caso = Pick<PropsMock, "caso">

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** "casos" ou "cases": o trecho da URL da lista, no idioma da página. */
export const pastaCasos = (idioma: PropsMock["idioma"]) =>
  routing.pathnames["/casos"][idioma].slice(1)

/** "03/23": a posição do caso na lista inteira. */
export const posicao = (caso: CasoMock) =>
  `${doisDigitos(caso.indice)}/${doisDigitos(caso.total)}`

/**
 * O tamanho do título: os títulos são frases (14 a 47 letras), então o
 * longo desce um degrau para o topo e a mídia caberem na primeira tela.
 */
export const comprimento = (titulo: string) => {
  if (titulo.length <= 22) return "curto"
  return titulo.length <= 32 ? "medio" : "longo"
}

/**
 * O ❯ de volta para /casos, como na página de projeto: no hover ou no
 * foco ele vira para trás. "Voltar" fica para o leitor de tela.
 */
export function SetaVoltar({ rotulos }: Pick<PropsMock, "rotulos">) {
  return (
    <Link
      href="/casos"
      aria-label={rotulos.voltarCurto}
      className="group/voltar -m-2 rounded-md p-2 font-mono text-sm text-vinho-claro"
    >
      <span
        aria-hidden
        className="inline-block transition-transform duration-500 ease-spring group-hover/voltar:rotate-180 group-focus-visible/voltar:rotate-180 motion-reduce:transition-none"
      >
        ❯
      </span>
    </Link>
  )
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

/** A stack em mono, numa linha que quebra onde precisar. */
export function ListaStack({ caso, className }: Caso & { className?: string }) {
  return (
    <ul
      className={cn(
        "flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground",
        className,
      )}
    >
      {caso.stack.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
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
}: PropsMock & { className?: string }) {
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
