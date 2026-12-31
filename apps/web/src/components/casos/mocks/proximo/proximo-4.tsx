"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { type ReactNode, useRef } from "react"

import { type CasoCartao, CartaoCaso } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Próximo, variante 4: "mais casos deste projeto". O fim da página é a
 * fileira dos outros casos do mesmo projeto, nos cartões de /casos (foto,
 * número no selo, resumo e laser no hover). A fileira se ajusta à conta:
 * um caso vira um cartão largo; dois, meio a meio; três ou mais, um trilho
 * que passa de lado (setas no computador, dedo no celular). Projeto de um
 * caso só mostra o próximo caso no cartão largo. "Todos os casos" fica no
 * alto, à direita.
 */

type Rotulos = PropsMock["rotulos"]

const PARADO = "(prefers-reduced-motion: reduce)"

const SETA =
  "flex size-11 items-center justify-center text-foreground/60 transition-[color,translate] duration-300 ease-out-expo hover:text-foreground"

function Cabecalho(props: {
  children?: ReactNode
  rotulos: Rotulos
  titulo: string
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <h2 className={ROTULO}>{props.titulo}</h2>
      <div className="flex items-center gap-4">
        {props.children}
        <Link
          href="/casos"
          className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {props.rotulos.voltar} →
        </Link>
      </div>
    </div>
  )
}

/** Três ou mais: o trilho que passa de lado, um cartão por vez. */
function Trilho(props: {
  casos: CasoCartao[]
  rotulos: Rotulos
  titulo: string
}) {
  const { casos, rotulos, titulo } = props
  const trilho = useRef<HTMLUListElement>(null)
  const passar = (sentido: number) => {
    const el = trilho.current
    const largura = el?.firstElementChild?.clientWidth ?? 0
    el?.scrollBy({
      behavior: matchMedia(PARADO).matches ? "auto" : "smooth",
      left: sentido * (largura + 16),
    })
  }
  return (
    <section className="flex flex-col gap-6 border-t border-border pt-10">
      <Cabecalho rotulos={rotulos} titulo={titulo}>
        <div className="hidden items-center md:flex">
          <button
            type="button"
            aria-label={rotulos.anterior}
            onClick={() => passar(-1)}
            className={cn(SETA, "hover:-translate-x-0.5")}
          >
            <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
          <button
            type="button"
            aria-label={rotulos.proximo}
            onClick={() => passar(1)}
            className={cn(SETA, "hover:translate-x-0.5")}
          >
            <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
        </div>
      </Cabecalho>
      <ul
        ref={trilho}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
      >
        {casos.map((caso) => (
          <li
            key={caso.slug}
            className="w-4/5 shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
          >
            <CartaoCaso
              caso={caso}
              ler={rotulos.ler}
              className="aspect-4/5 sm:aspect-4/3"
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Proximo4({ caso, rotulos }: PropsMock) {
  const { anterior, proximo } = caso.vizinhos
  const alvo = proximo ?? anterior
  const { irmaos } = caso
  if (!alvo && irmaos.length === 0) return null
  // Projeto de um caso só: o próximo caso (ou o anterior, no último).
  const sozinho = irmaos.length === 0
  const casos = sozinho && alvo ? [alvo] : irmaos
  const vizinho = proximo ? rotulos.proximo : rotulos.anterior
  const titulo = sozinho ? vizinho : rotulos.casosDoProjeto
  if (casos.length >= 3)
    return <Trilho casos={casos} rotulos={rotulos} titulo={titulo} />
  const [primeiro] = casos
  return (
    <section className="flex flex-col gap-6 border-t border-border pt-10">
      <Cabecalho rotulos={rotulos} titulo={titulo} />
      {casos.length === 1 && primeiro ? (
        <CartaoCaso
          caso={primeiro}
          ler={rotulos.ler}
          grande
          inteira
          aberto
          tamanhos="(min-width: 1024px) 80rem, 100vw"
          className="aspect-4/5 sm:aspect-video lg:aspect-21/9"
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {casos.map((c) => (
            <CartaoCaso
              key={c.slug}
              caso={c}
              ler={rotulos.ler}
              tamanhos="(min-width: 768px) 40rem, 100vw"
              className="aspect-4/5 sm:aspect-4/3"
            />
          ))}
        </div>
      )}
    </section>
  )
}
