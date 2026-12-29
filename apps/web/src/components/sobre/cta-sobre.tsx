"use client"

import type { ReactNode } from "react"

import { CTAS } from "./cta-variantes"
import { useVariante } from "./variante"

/**
 * O fim da página Sobre. Com `?cta=1..5` mostra um dos mocks de 29/12; sem o
 * parâmetro, o contato de sempre, que vem pronto do servidor.
 */
export function CtaSobre({ children }: { children: ReactNode }) {
  const variante = useVariante("cta")
  const Escolhido = variante ? CTAS[variante - 1] : undefined
  return Escolhido ? <Escolhido /> : children
}
