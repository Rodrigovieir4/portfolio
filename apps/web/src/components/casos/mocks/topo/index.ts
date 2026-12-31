import type { ComponentType } from "react"

import type { PropsMock } from "../partes"

import { Topo1 } from "./topo-1"
import { Topo2 } from "./topo-2"
import { Topo3 } from "./topo-3"
import { Topo4 } from "./topo-4"
import { Topo5 } from "./topo-5"

/** As variantes desta seção, na ordem dos botões do painel. */
export const TOPO: ComponentType<PropsMock>[] = [
  Topo1,
  Topo2,
  Topo3,
  Topo4,
  Topo5,
]
