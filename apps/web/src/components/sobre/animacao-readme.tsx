"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

import { areaDeRolagem } from "../inicio/rolagem"
import { animarReadme, limparReadme } from "./readme-animacoes"

/**
 * Liga a animação do README (readme-animacoes.ts) com movimento liberado no
 * sistema. Este efeito roda antes do Movimento do layout (que é irmão de
 * baixo da página), então dá tempo de tirar as marcas `data-mov` da janela:
 * assim o movimento genérico não anima as mesmas partes por cima.
 */
export function AnimacaoReadme() {
  const pathname = usePathname()

  useEffect(() => {
    const janela = document.querySelector<HTMLElement>('[data-md="janela"]')
    if (!janela) return
    soltarMovimento(janela)
    ScrollTrigger.defaults({ scroller: areaDeRolagem() ?? window })
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () =>
      animarReadme(janela),
    )
    return () => {
      mm.revert()
      limparReadme()
    }
  }, [pathname])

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
