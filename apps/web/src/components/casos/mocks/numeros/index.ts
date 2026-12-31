import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Numeros1 } from "./numeros-1"
import { Numeros2 } from "./numeros-2"
import { Numeros3 } from "./numeros-3"
import { Numeros4 } from "./numeros-4"

/** As variantes desta seção, na ordem dos botões do painel. */
export const NUMEROS: ComponentType<PropsMock>[] = [
  Numeros1,
  Numeros2,
  Numeros3,
  Numeros4,
]
