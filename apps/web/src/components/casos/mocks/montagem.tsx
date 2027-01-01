"use client"

import type { PropsMock } from "./partes"

import { Historia3 } from "./historia/historia-3"
import { Licoes2 } from "./licoes/licoes-2"
import { Midia5 } from "./midia/midia-5"
import { Numeros3 } from "./numeros/numeros-3"
import { Proximo5 } from "./proximo/proximo-5"
import { Topo3 } from "./topo/topo-3"

/**
 * A página do caso montada com as partes que o Rodrigo escolheu (01/01):
 * topo 3, mídia 5, história 3, números 3, lições 2 (passando pela
 * rolagem) e próximo 5 (anterior à esquerda, próximo à direita). O topo e
 * a mídia ficam mais perto, como na página de projeto.
 */
export function Montagem(props: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <div className="flex flex-col gap-10 lg:gap-12">
        <Topo3 {...props} />
        <Midia5 {...props} />
      </div>
      <Historia3 {...props} />
      <Numeros3 {...props} />
      <Licoes2 {...props} />
      <Proximo5 {...props} />
    </div>
  )
}
