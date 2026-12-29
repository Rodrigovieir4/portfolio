"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { areaDeRolagem } from "../inicio/rolagem"
import { ANIMACOES, limparReadme } from "./readme-animacoes"
import { emModoMocks, lerVariante, useRodada } from "./variante"

/**
 * Liga a animação do README pedida em `?anim=1..5` (mocks de 29/12). Fora do
 * modo de mocks, não faz nada e vale o movimento de sempre do site. Cada
 * escolha no painel roda a animação de novo, do começo.
 *
 * Este efeito roda antes do Movimento do layout (que é irmão de baixo da
 * página), então dá tempo de tirar as marcas `data-mov` da janela: assim o
 * movimento genérico não anima as mesmas partes por cima.
 */
export function AnimacaoReadme() {
  const pathname = usePathname()
  const rodada = useRodada("anim")

  useEffect(() => {
    const janela = document.querySelector<HTMLElement>('[data-md="janela"]')
    if (!janela || !emModoMocks()) return
    soltarMovimento(janela)
    const variante = lerVariante("anim")
    const animar = variante ? ANIMACOES[variante - 1] : undefined
    if (!animar) return
    ScrollTrigger.defaults({ scroller: areaDeRolagem() ?? window })
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => animar(janela))
    return () => {
      mm.revert()
      limparReadme()
    }
  }, [pathname, rodada])

  return null
}

/** Tira a janela do movimento genérico, para ele não animar por cima. */
function soltarMovimento(janela: HTMLElement) {
  for (const el of [
    janela,
    ...janela.querySelectorAll<HTMLElement>("[data-mov]"),
  ]) {
    if (!el.dataset.mov) continue
    el.dataset.movMock = el.dataset.mov
    delete el.dataset.mov
  }
}
