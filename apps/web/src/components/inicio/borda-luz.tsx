"use client"

import { useEffect, useRef } from "react"

/** Passos do observador: avisa a cada 5% da seção que entra ou sai. */
const PASSOS = Array.from({ length: 21 }, (_, i) => i / 20)

/**
 * A luz colorida em volta dos casos (`borda-luz`). Dos lados ela sempre
 * aparece; em cima e embaixo (pedido do Rodrigo, 10/12, pelo ar de cinema
 * da "Image Gallery") só acende com a seção ocupando a tela quase toda, para
 * a faixa de luz não cortar seco na emenda com o sobre e com os números
 * enquanto a página rola.
 */
export function BordaLuz() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const no = ref.current
    if (!no) return
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada) return
        const tela = entrada.rootBounds?.height ?? innerHeight
        const cheia = entrada.intersectionRect.height / tela > 0.92
        no.dataset.cheia = String(cheia)
      },
      { threshold: PASSOS },
    )
    observador.observe(no)
    return () => observador.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 borda-luz"
    />
  )
}
