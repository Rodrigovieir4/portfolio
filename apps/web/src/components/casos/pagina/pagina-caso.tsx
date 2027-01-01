"use client"

import type { PropsCaso } from "./partes"

import { Historia } from "./historia"
import { Licoes } from "./licoes"
import { Midia } from "./midia"
import { Numeros } from "./numeros"
import { Proximo } from "./proximo"
import { Topo } from "./topo"

/**
 * A página de cada caso, fechada com o Rodrigo em 01/01: o topo centrado,
 * a mídia em carrossel, a história em holofote, os números em odômetro,
 * as lições uma por vez (passando pela rolagem) e o fim com o caso
 * anterior à esquerda e o próximo à direita. O topo e a mídia ficam mais
 * perto, como na página de projeto.
 */
export function PaginaCaso(props: PropsCaso) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <div className="flex flex-col gap-10 lg:gap-12">
        <Topo {...props} />
        <Midia {...props} />
      </div>
      <Historia {...props} />
      <Numeros {...props} />
      <Licoes {...props} />
      <Proximo {...props} />
    </div>
  )
}
