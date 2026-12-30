"use client"

import { Destaques as DestaquesLista } from "../mock-cinema"
import { Destaques as DestaquesAcendem } from "../mock-cinema-4"
import { DestaquesGrade } from "../mock-cinema-5"
import { Destaques as DestaquesSimples } from "../mock-cinema-6"
import { Destaques5 } from "./destaques-5"
import { Destaques6 } from "./destaques-6"
import { Destaques7 } from "./destaques-7"
import { Destaques8 } from "./destaques-8"

/** As versões dos destaques: 1 a 4 já vistas, 5 a 8 novas. */
export const DESTAQUES = [
  DestaquesLista,
  DestaquesAcendem,
  DestaquesGrade,
  DestaquesSimples,
  Destaques5,
  Destaques6,
  Destaques7,
  Destaques8,
]
