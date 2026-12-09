import type { RefObject } from "react"

import { useEffect } from "react"

import { maquinaLeve } from "./capacidade"
import { naVolta, semMovimento } from "./use-faixa"

/** Entre um cartão e o seguinte, na entrada. */
const ESCADA = 0.12

/** A entrada só toca uma vez por visita, mesmo voltando ao início. */
let jaEntrou = false

/**
 * Os cartões da galeria de casos entram em desfoque, do centro para as
 * pontas, na primeira vez que a faixa aparece na tela (escolha do Rodrigo,
 * 09/12, entre cinco efeitos). O palco ganha `data-entrada` ("fora" esconde,
 * "dentro" anima, utilitário `entrada-desfoque`) e cada cartão, o atraso pela
 * distância do centro. Sem movimento ou em máquina fraca, só aparecem.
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
    if (!palco || jaEntrou || semMovimento() || maquinaLeve()) return
    palco.dataset.entrada = "fora"
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada || entrada.intersectionRatio < 0.35) return
        const cartoes = cartoesRef.current
        for (const [indice, cartao] of cartoes.entries()) {
          const d = Math.abs(naVolta(indice - ativoRef.current, cartoes.length))
          cartao?.style.setProperty("--atraso", `${d * ESCADA}s`)
        }
        palco.dataset.entrada = "dentro"
        jaEntrou = true
        olho.disconnect()
      },
      { threshold: 0.35 },
    )
    olho.observe(palco)
    return () => olho.disconnect()
  }, [ativoRef, cartoesRef, palcoRef])
}
