import type { RefObject } from "react"

import gsap from "gsap"
import { useEffect } from "react"

import { semMovimento } from "./use-faixa"

/** Passos do observador: avisa a cada 5% da seção que entra ou sai. */
const PASSOS = Array.from({ length: 21 }, (_, i) => i / 20)
/** Casos por segundo que acendem a moldura inteira. */
const GIRO_CHEIO = 1.5

/**
 * A luz colorida em volta dos casos (`borda-luz`, por cima dos cartões, que
 * suaviza as bordas do carrossel). Dos lados ela fica sempre; a moldura (as
 * laterais até o canto e as faixas de cima e de baixo) acende quando o
 * carrossel gira e apaga devagar quando ele para (pedido do Rodrigo, 10/12,
 * pelo ar de cinema da "Image Gallery"). Escreve `--luz-giro`, de 0 a 1, na
 * seção. Só com a seção enchendo a tela, para a faixa de luz não cortar seco
 * na emenda com o sobre e com os números; nada na grade nem para quem pede
 * menos movimento.
 */
export function useLuzGiro({
  faixaRef,
  palcoRef,
}: {
  faixaRef: RefObject<{ grade: number; pos: number }>
  palcoRef: RefObject<HTMLElement | null>
}) {
  useEffect(() => {
    const secao = palcoRef.current?.closest<HTMLElement>('[data-mov="arco"]')
    if (!secao || semMovimento()) return
    const estado = { cheia: false, luz: 0, pos: faixaRef.current.pos }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada) return
        const tela = entrada.rootBounds?.height ?? innerHeight
        estado.cheia = entrada.intersectionRect.height / tela > 0.92
      },
      { threshold: PASSOS },
    )
    observador.observe(secao)
    const acender = (_: number, passo: number) => {
      const { grade, pos } = faixaRef.current
      const giro = Math.abs(pos - estado.pos) / Math.max(passo / 1000, 0.001)
      estado.pos = pos
      const alvo = estado.cheia
        ? Math.min(1, giro / GIRO_CHEIO) * (1 - grade)
        : 0
      // Acende rápido e apaga devagar, como luz de projetor.
      const luz =
        estado.luz + (alvo - estado.luz) * (alvo > estado.luz ? 0.2 : 0.035)
      const nova = luz < 0.005 ? 0 : luz
      if (nova === estado.luz) return
      estado.luz = nova
      secao.style.setProperty("--luz-giro", estado.luz.toFixed(3))
    }
    gsap.ticker.add(acender)
    return () => {
      observador.disconnect()
      gsap.ticker.remove(acender)
      secao.style.removeProperty("--luz-giro")
    }
  }, [faixaRef, palcoRef])
}
