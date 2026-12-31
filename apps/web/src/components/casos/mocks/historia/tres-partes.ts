import type { PropsMock } from "../partes"

export type Chave = "decisao" | "problema" | "resultado"

export interface Parte {
  chave: Chave
  rotulo: string
  texto: string
}

/** Problema, decisão e resultado, na ordem, com o rótulo de cada um. */
export function tresPartes({
  caso,
  rotulos,
}: Pick<PropsMock, "caso" | "rotulos">): Parte[] {
  return (["problema", "decisao", "resultado"] as const).map((chave) => ({
    chave,
    rotulo: rotulos[chave],
    texto: caso[chave],
  }))
}
