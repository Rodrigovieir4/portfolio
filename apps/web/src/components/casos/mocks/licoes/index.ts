import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Licoes1 } from "./licoes-1"
import { Licoes2 } from "./licoes-2"
import { Licoes3 } from "./licoes-3"
import { Licoes4 } from "./licoes-4"

/** As variantes desta seção, na ordem dos botões do painel. */
export const LICOES: ComponentType<PropsMock>[] = [
  Licoes1,
  Licoes2,
  Licoes3,
  Licoes4,
]
