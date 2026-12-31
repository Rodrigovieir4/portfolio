"use client"

import type { ComponentType } from "react"

import type { PropsMock } from "./partes"

import { HISTORIA } from "./historia"
import { LICOES } from "./licoes"
import { MIDIA } from "./midia"
import { NUMEROS } from "./numeros"
import { PROXIMO } from "./proximo"
import { TOPO } from "./topo"

/** As seções do painel, na ordem da página, com as variantes de cada uma. */
export const SECOES = [
  ["topo", "topo", TOPO],
  ["midia", "mídia", MIDIA],
  ["historia", "história", HISTORIA],
  ["numeros", "números", NUMEROS],
  ["licoes", "lições", LICOES],
  ["proximo", "próximo", PROXIMO],
] as const

export type Chave = (typeof SECOES)[number][0]
export type Escolha = Record<Chave, number>

/** A variante escolhida de uma seção (contando de 1), ou nada se não há. */
function Parte({
  escolha,
  props,
  variantes,
}: {
  escolha: number
  props: PropsMock
  variantes: readonly ComponentType<PropsMock>[]
}) {
  const Variante = variantes[escolha - 1] ?? variantes[0]
  return Variante ? <Variante {...props} /> : null
}

/**
 * A página do caso montada com a variante escolhida de cada seção. O topo
 * e a mídia ficam mais perto, como na página de projeto.
 */
export function Montagem({
  escolha,
  ...props
}: PropsMock & { escolha: Escolha }) {
  const [topo, midia, ...resto] = SECOES
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <div className="flex flex-col gap-10 lg:gap-12">
        <Parte escolha={escolha.topo} props={props} variantes={topo[2]} />
        <Parte escolha={escolha.midia} props={props} variantes={midia[2]} />
      </div>
      {resto.map(([chave, , variantes]) => (
        <Parte
          key={chave}
          escolha={escolha[chave]}
          props={props}
          variantes={variantes}
        />
      ))}
    </div>
  )
}
