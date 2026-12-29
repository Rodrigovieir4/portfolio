"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { areaDeRolagem } from "../inicio/rolagem"
import { ANIMACOES, limparReadme } from "./readme-animacoes"
import { lerVariante } from "./variante"

/**
 * Liga a animação do README pedida em `?anim=1..5` (mocks de 29/12). Sem o
 * parâmetro, não faz nada e vale o movimento de sempre do site.
 *
 * Este efeito roda antes do Movimento do layout (que é irmão de baixo da
 * página), então dá tempo de tirar as marcas `data-mov` da janela: assim o
 * movimento genérico não anima as mesmas partes por cima.
 */
export function AnimacaoReadme() {
  const pathname = usePathname()

  useEffect(() => {
    const variante = lerVariante("anim")
    const animar = variante ? ANIMACOES[variante - 1] : undefined
    const janela = document.querySelector<HTMLElement>('[data-md="janela"]')
    if (!animar || !janela) return
    const marcados = [
      janela,
      ...janela.querySelectorAll<HTMLElement>("[data-mov]"),
    ]
    for (const el of marcados) {
      el.dataset.movMock = el.dataset.mov
      delete el.dataset.mov
    }
    ScrollTrigger.defaults({ scroller: areaDeRolagem() ?? window })
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => animar(janela))
    return () => {
      mm.revert()
      limparReadme()
    }
  }, [pathname])

  return null
}
