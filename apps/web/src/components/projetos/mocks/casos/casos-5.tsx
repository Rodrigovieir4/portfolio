"use client"

import { CartaoCaso } from "@/components/casos/cartao-caso"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * Casos 5, "mosaico" (30/12): os casos do projeto no mosaico da página de
 * casos (casos-mosaico.tsx, escolhido pelo Rodrigo), com o mesmo cartão e
 * as mesmas formas. Sem o filtro, porque aqui é um projeto só; em cima, o
 * rótulo da seção sobre o fio, como as outras seções da página.
 */

interface Forma {
  aberto?: boolean
  classe: string
  grande?: boolean
  inteira?: boolean
}

/*
 * As formas do mosaico de /casos, copiadas de lá (não são exportadas).
 * shortcut: só as duas primeiras faixas e as sobras; projeto nenhum passa
 * de 8 casos hoje. Com mais, trazer as outras faixas de casos-mosaico.tsx.
 */
const LARGO_ALTO: Forma = {
  classe: "row-span-6 md:col-span-2 lg:col-span-7",
  grande: true,
  inteira: true,
}
const LARGO_BAIXO: Forma = { classe: "row-span-3 lg:col-span-5", inteira: true }
const FAIXA_PEQUENA: Forma[] = [
  { classe: "row-span-4 lg:col-span-3" },
  { classe: "row-span-4 lg:col-span-4" },
  { classe: "row-span-4 lg:col-span-5", inteira: true },
]
const FAIXAS: Forma[][] = [
  [LARGO_ALTO, LARGO_BAIXO, LARGO_BAIXO],
  FAIXA_PEQUENA,
]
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

/** A forma de cada caso, faixa a faixa, como em /casos. */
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

const dois = (n: number) => String(n).padStart(2, "0")

export function Casos5({ projeto, rotulos }: PropsMock) {
  const { casos } = projeto
  if (casos.length === 0) return null
  const lista = formas(casos.length)
  return (
    <section
      data-mock-casos
      className="flex flex-col gap-10 border-t border-border pt-10"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {dois(casos.length)}
        </span>
      </h2>
      <Surgir>
        <ul className="grid grid-flow-row-dense auto-rows-20 gap-5 md:grid-cols-2 lg:grid-cols-12">
          {casos.map((caso, i) => {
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
      </Surgir>
    </section>
  )
}
