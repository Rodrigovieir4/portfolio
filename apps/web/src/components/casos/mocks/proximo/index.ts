import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Proximo1 } from "./proximo-1"
import { Proximo2 } from "./proximo-2"
import { Proximo3 } from "./proximo-3"
import { Proximo4 } from "./proximo-4"
import { Proximo5 } from "./proximo-5"

/** As variantes desta seção, na ordem dos botões do painel. */
export const PROXIMO: ComponentType<PropsMock>[] = [
  Proximo1,
  Proximo2,
  Proximo3,
  Proximo4,
  Proximo5,
]
