import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Historia1 } from "./historia-1"
import { Historia2 } from "./historia-2"
import { Historia3 } from "./historia-3"
import { Historia4 } from "./historia-4"
import { Historia5 } from "./historia-5"

/** As variantes desta seção, na ordem dos botões do painel. */
export const HISTORIA: ComponentType<PropsMock>[] = [
  Historia1,
  Historia2,
  Historia3,
  Historia4,
  Historia5,
]
