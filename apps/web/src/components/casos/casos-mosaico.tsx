"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import { type CasoCartao, CartaoCaso } from "./cartao-caso"

export interface ProjetoFiltro {
  nome: string
  slug: string
  total: number
}

interface Rotulos {
  ler: string
  todos: string
}

interface Forma {
  aberto?: boolean
  classe: string
  grande?: boolean
  inteira?: boolean
}

/*
 * O mosaico (mock 5, escolhido pelo Rodrigo em 30/12, "meio desorganizado
 * assim mesmo"). Cada forma tem a altura em linhas de 5rem, em qualquer
 * tela, e a largura em colunas de 12 no computador. Cada faixa fecha as 12
 * colunas sem buraco; trocar a ordem das formas dentro da faixa desmonta o
 * encaixe.
 */
const LARGO_ALTO = {
  classe: "row-span-6 md:col-span-2 lg:col-span-7",
  grande: true,
  inteira: true,
}
const LARGO_BAIXO = { classe: "row-span-3 lg:col-span-5", inteira: true }
const ESTREITO = { classe: "row-span-3 lg:col-span-4", inteira: true }
const FAIXA_PEQUENA: Forma[] = [
  { classe: "row-span-4 lg:col-span-3" },
  { classe: "row-span-4 lg:col-span-4" },
  { classe: "row-span-4 lg:col-span-5", inteira: true },
]
const FAIXAS: Forma[][] = [
  [LARGO_ALTO, LARGO_BAIXO, LARGO_BAIXO],
  FAIXA_PEQUENA,
  [
    { classe: "row-span-6 lg:col-span-4" },
    ESTREITO,
    ESTREITO,
    ESTREITO,
    ESTREITO,
  ],
  [
    { classe: "row-span-4 lg:col-span-5", inteira: true },
    {
      aberto: true,
      classe: "row-span-4 md:col-span-2 lg:col-span-7",
      inteira: true,
    },
  ],
  [
    { classe: "row-span-5 lg:col-span-4" },
    { classe: "row-span-5 lg:col-span-3" },
    { aberto: true, classe: "row-span-5 lg:col-span-5" },
  ],
  // A primeira, espelhada: o cartão grande à direita.
  [LARGO_BAIXO, LARGO_ALTO, LARGO_BAIXO],
]
/** Para fechar a última faixa quando sobram 1 ou 2 casos (no filtro). */
const SOBRA_UM: Forma[] = [
  {
    classe: "row-span-5 md:col-span-2 lg:col-span-12",
    grande: true,
    inteira: true,
  },
]
const SOBRA_DOIS: Forma[] = [
  { aberto: true, classe: "row-span-5 lg:col-span-7", inteira: true },
  { classe: "row-span-5 lg:col-span-5", inteira: true },
]

/** A forma de cada caso, faixa a faixa, na ordem da lista. */
function formas(total: number) {
  const lista: Forma[] = []
  for (let vez = 0; lista.length < total; vez++) {
    const resto = total - lista.length
    let faixa = FAIXAS[vez % FAIXAS.length] ?? FAIXA_PEQUENA
    if (faixa.length > resto) {
      if (resto >= 3) faixa = FAIXA_PEQUENA
      else faixa = resto === 2 ? SOBRA_DOIS : SOBRA_UM
    }
    lista.push(...faixa)
  }
  return lista
}

/** Botões do filtro por projeto, em texto mono, com o total de cada um. */
function Filtro({
  filtro,
  projetos,
  rotulos,
  setFiltro,
  total,
}: {
  filtro: null | string
  projetos: ProjetoFiltro[]
  rotulos: Rotulos
  setFiltro: (slug: null | string) => void
  total: number
}) {
  const opcoes = [{ nome: rotulos.todos, slug: null, total }, ...projetos]
  return (
    <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
      {opcoes.map((opcao) => {
        const ativo = filtro === opcao.slug
        return (
          <button
            key={opcao.slug ?? "todos"}
            type="button"
            aria-pressed={ativo}
            onClick={() => setFiltro(opcao.slug)}
            className={cn(
              "py-1 text-muted-foreground transition-colors hover:text-foreground",
              ativo && "text-vinho-claro hover:text-vinho-claro",
            )}
          >
            {/* Só o nome sublinha; o total fica de fora (pedido de 30/12). */}
            <span
              className={cn(
                ativo && "underline decoration-vinho-claro underline-offset-8",
              )}
            >
              {opcao.nome}
            </span>
            <span className="ml-1.5 text-muted-foreground">{opcao.total}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Os casos em mosaico, com o filtro por projeto em cima. */
export function CasosMosaico({
  casos,
  projetos,
  rotulos,
}: {
  casos: CasoCartao[]
  projetos: ProjetoFiltro[]
  rotulos: Rotulos
}) {
  const [filtro, setFiltro] = useState<null | string>(null)
  const visiveis = filtro
    ? casos.filter((caso) => caso.projetoSlug === filtro)
    : casos
  const lista = formas(visiveis.length)

  return (
    <>
      <Filtro
        filtro={filtro}
        projetos={projetos}
        rotulos={rotulos}
        setFiltro={setFiltro}
        total={casos.length}
      />
      <ul className="mt-8 grid grid-flow-row-dense auto-rows-20 gap-5 md:grid-cols-2 lg:grid-cols-12">
        {visiveis.map((caso, i) => {
          const forma = lista[i] ?? { classe: "row-span-4 lg:col-span-4" }
          return (
            <li key={caso.slug} className={forma.classe}>
              <CartaoCaso
                aberto={forma.aberto ?? forma.grande}
                caso={caso}
                className="size-full"
                grande={forma.grande}
                inteira={forma.inteira}
                ler={rotulos.ler}
                tamanhos="(min-width: 768px) 50vw, 100vw"
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}
