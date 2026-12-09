import type { RefObject } from "react"

import { useEffect, useSyncExternalStore } from "react"

import { maquinaLeve } from "./capacidade"
import { naVolta, semMovimento } from "./use-faixa"

/**
 * Efeitos de entrada dos cartões da galeria de casos, para o Rodrigo
 * escolher (09/12). Troca pelo endereço: `?efeito=desfoque`, `cortina`,
 * `laser`, `pixel` ou `glitch`. Os efeitos são utilitários `entrada-*` no
 * globals.css. Escolhido um, os outros saem deste arquivo e do CSS.
 */
export const EFEITOS = {
  cortina: "entrada-cortina",
  desfoque: "entrada-desfoque",
  glitch: "entrada-glitch",
  laser: "entrada-laser",
  pixel: "entrada-pixel",
} as const
export type Efeito = keyof typeof EFEITOS

const semAviso = () => () => {}
function efeitoDoEndereco(): Efeito {
  const pedido = new URLSearchParams(location.search).get("efeito") ?? ""
  return pedido in EFEITOS ? (pedido as Efeito) : "desfoque"
}

/** O efeito pedido pelo endereço; no servidor, o desfoque. */
export const useEfeito = () =>
  useSyncExternalStore(semAviso, efeitoDoEndereco, () => "desfoque" as const)

/** Entre um cartão e o seguinte, na entrada. */
const ESCADA = 0.12

/**
 * Toca a entrada quando a faixa aparece na tela e a rearma quando ela sai: o
 * palco ganha `data-entrada` ("fora" esconde, "dentro" anima) e cada cartão,
 * o atraso pela distância do centro. Sem movimento ou em máquina fraca, os
 * cartões só aparecem.
 */
export function useEntrada({
  ativoRef,
  cartoesRef,
  palcoRef,
}: {
  ativoRef: RefObject<number>
  cartoesRef: RefObject<(HTMLElement | null)[]>
  palcoRef: RefObject<HTMLDivElement | null>
}) {
  useEffect(() => {
    const palco = palcoRef.current
    if (!palco || semMovimento() || maquinaLeve()) return
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada) return
        if (entrada.intersectionRatio === 0) {
          palco.dataset.entrada = "fora"
          return
        }
        if (entrada.intersectionRatio < 0.35) return
        const cartoes = cartoesRef.current
        for (const [indice, cartao] of cartoes.entries()) {
          const d = Math.abs(naVolta(indice - ativoRef.current, cartoes.length))
          cartao?.style.setProperty("--atraso", `${d * ESCADA}s`)
        }
        palco.dataset.entrada = "dentro"
      },
      { threshold: [0, 0.35] },
    )
    olho.observe(palco)
    return () => olho.disconnect()
  }, [ativoRef, cartoesRef, palcoRef])
}
