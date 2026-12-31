import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Midia1 } from "./midia-1"
import { Midia2 } from "./midia-2"
import { Midia3 } from "./midia-3"
import { Midia4 } from "./midia-4"
import { Midia5 } from "./midia-5"

/** As variantes desta seção, na ordem dos botões do painel. */
export const MIDIA: ComponentType<PropsMock>[] = [
  Midia1,
  Midia2,
  Midia3,
  Midia4,
  Midia5,
]
