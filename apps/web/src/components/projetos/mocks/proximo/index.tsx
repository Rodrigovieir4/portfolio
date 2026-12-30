"use client"

import { ProximoCapa } from "../mock-cinema-5"
import { Vizinhos } from "../mock-cinema-6"
import { Proximo } from "../partes"
import { Proximo4 } from "./proximo-4"
import { Proximo5 } from "./proximo-5"
import { Proximo6 } from "./proximo-6"
import { Proximo7 } from "./proximo-7"

/**
 * As versões do fim da página (o próximo projeto): 1 a de hoje, 2 a capa
 * seguindo o mouse (cinema 5), 3 anterior e próximo lado a lado (cinema 6)
 * e 4 a 7 novas.
 */
export const PROXIMOS = [
  Proximo,
  ProximoCapa,
  Vizinhos,
  Proximo4,
  Proximo5,
  Proximo6,
  Proximo7,
]
