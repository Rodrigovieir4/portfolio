"use client"

import { type PropsMock, Casos } from "../partes"
import { Casos2 } from "./casos-2"
import { Casos3 } from "./casos-3"
import { Casos4 } from "./casos-4"
import { Casos5 } from "./casos-5"
import { Casos6 } from "./casos-6"
import { Casos7 } from "./casos-7"

/** 1. A grade de hoje, como referência. */
function CasosGrade({ projeto, rotulos }: PropsMock) {
  return <Casos discreto projeto={projeto} rotulos={rotulos} />
}

/** As versões da seção de casos: 1 a de hoje, 2 a 7 novas. */
export const CASOS = [
  CasosGrade,
  Casos2,
  Casos3,
  Casos4,
  Casos5,
  Casos6,
  Casos7,
]
