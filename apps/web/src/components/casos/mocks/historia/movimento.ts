import { useEffect, useRef, useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { areaDeRolagem } from "@/components/inicio/rolagem"

/*
 * Movimento comum aos mocks da história e das lições: o modo calmo (sem
 * movimento ou em máquina fraca) e o avanço de uma seção pela tela.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

const nadaMuda = () => () => {}

/** Sem movimento ou em máquina fraca: tudo parado e aceso. */
export function useCalmo() {
  return useSyncExternalStore(
    nadaMuda,
    () => maquinaLeve() || matchMedia(PARADO).matches,
    () => true,
  )
}

export type Desenhar = (el: HTMLElement, avanco: number) => void

/**
 * Liga um desenho ao avanço da seção pela tela: 0 quando o topo dela passa
 * a linha `inicio` (fração da altura da área que rola), 1 quando o pé
 * passa a linha `fim`. Calmo, desenha o fim de uma vez e não ouve nada.
 * `desenhar` precisa ser estável (função de módulo).
 */
export function useAvanco<T extends HTMLElement>(
  desenhar: Desenhar,
  faixa: { fim: number; inicio: number },
) {
  const ref = useRef<T>(null)
  const calmo = useCalmo()
  const { fim, inicio } = faixa
  useEffect(() => {
    const el = ref.current
    const area = areaDeRolagem()
    if (!el) return
    if (calmo || !area) {
      desenhar(el, 1)
      return
    }
    let quadro = 0
    const medir = () => {
      const caixa = el.getBoundingClientRect()
      const altura = area.clientHeight
      const linha = area.getBoundingClientRect().top + inicio * altura
      const percurso = (inicio - fim) * altura + caixa.height
      const avanco = (linha - caixa.top) / Math.max(percurso, 1)
      desenhar(el, Math.min(Math.max(avanco, 0), 1))
    }
    const rolar = () => {
      cancelAnimationFrame(quadro)
      quadro = requestAnimationFrame(medir)
    }
    medir()
    area.addEventListener("scroll", rolar, { passive: true })
    window.addEventListener("resize", rolar)
    return () => {
      cancelAnimationFrame(quadro)
      area.removeEventListener("scroll", rolar)
      window.removeEventListener("resize", rolar)
    }
  }, [calmo, desenhar, fim, inicio])
  return ref
}
