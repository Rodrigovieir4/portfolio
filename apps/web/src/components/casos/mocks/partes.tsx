"use client"

import { useState } from "react"

import { Comando } from "@/components/inicio/comando"
import { cn } from "@/lib/utils"

/*
 * Peças comuns aos 5 mocks da página de casos (29/12, pedido do Rodrigo:
 * "dar uma melhorada na página de casos, 5 mocks com os estilos das já
 * feitas"). Saem quando ele escolher um.
 */

/** Um caso já traduzido, pronto para qualquer mock desenhar. */
export interface CasoMock {
  /** A arte do projeto do caso (a mesma da página de projetos). */
  capa?: string
  data: string
  decisao: string
  metricas: { rotulo: string; valor: string }[]
  problema: string
  projeto: string
  projetoSlug: string
  resultado: string
  resumo: string
  slug: string
  stack: string[]
  titulo: string
}

export interface ProjetoMock {
  nome: string
  slug: string
  total: number
}

export interface RotulosMock {
  decisao: string
  descricao: string
  emBreve: string
  ler: string
  numeros: string
  problema: string
  resultado: string
  titulo: string
  todos: string
}

export interface PropsMock {
  casos: CasoMock[]
  projetos: ProjetoMock[]
  rotulos: RotulosMock
}

export const linkDoCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** Comando, título e descrição, no desenho da página de projetos. */
export function Cabecalho({
  comando,
  rotulos,
}: {
  comando: string
  rotulos: RotulosMock
}) {
  return (
    <>
      <Comando texto={comando} className="mb-4" />
      <h1 className="text-6xl font-semibold tracking-tight md:text-8xl">
        {rotulos.titulo}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
        {rotulos.descricao}
      </p>
    </>
  )
}

/** O projeto escolhido no filtro (`null` mostra todos) e o que sobra. */
export function useFiltro(casos: CasoMock[]) {
  const [filtro, setFiltro] = useState<null | string>(null)
  const visiveis = filtro
    ? casos.filter((caso) => caso.projetoSlug === filtro)
    : casos
  return { filtro, setFiltro, visiveis }
}

/** Botões do filtro por projeto, em texto mono, com o total de cada um. */
export function Filtro({
  filtro,
  prefixo = "",
  projetos,
  rotulos,
  setFiltro,
  total,
}: {
  filtro: null | string
  prefixo?: string
  projetos: ProjetoMock[]
  rotulos: RotulosMock
  setFiltro: (slug: null | string) => void
  total: number
}) {
  const opcoes = [{ nome: rotulos.todos, slug: null, total }, ...projetos]
  return (
    <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
      {opcoes.map((opcao) => (
        <button
          key={opcao.slug ?? "todos"}
          type="button"
          aria-pressed={filtro === opcao.slug}
          onClick={() => setFiltro(opcao.slug)}
          className={cn(
            "py-1 text-muted-foreground underline-offset-8 transition-colors hover:text-foreground",
            filtro === opcao.slug &&
              "text-vinho-claro underline decoration-vinho-claro hover:text-vinho-claro",
          )}
        >
          {prefixo}
          {prefixo ? (opcao.slug ?? rotulos.todos.toLowerCase()) : opcao.nome}
          <span className="ml-1.5 text-muted-foreground">{opcao.total}</span>
        </button>
      ))}
    </div>
  )
}

/** Janela como a do README do Sobre: três pontos e o caminho do arquivo. */
export function Janela({
  arquivo,
  children,
}: {
  arquivo: string
  children: React.ReactNode
}) {
  return (
    <div className="overflow-clip rounded-2xl border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
        <span aria-hidden className="size-3 rounded-full bg-vinho-claro" />
        <span aria-hidden className="size-3 rounded-full bg-muted-foreground" />
        <span aria-hidden className="size-3 rounded-full bg-foreground/30" />
        <span className="ml-3 truncate font-mono text-xs text-muted-foreground">
          {arquivo}
        </span>
      </div>
      {children}
    </div>
  )
}
