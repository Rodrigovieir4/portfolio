import type { RefObject } from "react"

import gsap from "gsap"
import { useEffect } from "react"

import { maquinaLeve } from "./capacidade"
import { type Medidas, passo } from "./faixa-curva"

/**
 * Cartões que entram pela borda da tela ao girar a faixa saem de um borrão
 * grande e assentam, como a entrada da seção (escolha do Rodrigo em 10/12,
 * no lugar dos blocos da prévia, que pareciam um glitch). O reflexo embaixo
 * desfoca junto.
 */

/** Quanto dura a revelação, em ms. */
const DURACAO = 900
/** Fora desta fração da largura (a partir do centro), o cartão saiu. */
const BORDA = 0.62

interface Estado {
  /** Quando a revelação começa (ms); `null` sem revelação. */
  inicio: null | number
  visivel: boolean
}

/** Sai rápido e assenta devagar. */
const suave = (t: number) => 1 - (1 - t) ** 3

/** Um quadro do desfoque, com `rev` de 0 a 1; em 1, devolve o normal. */
function desfocar(cartao: HTMLElement, rev: number) {
  const tela = cartao.querySelector<HTMLElement>("[data-revelar]")
  const reflexo = cartao.querySelector<HTMLElement>("[data-reflexo]")
  if (!tela) return
  const e = suave(rev)
  const fim = rev >= 1
  const filtro = fim ? "" : `blur(${((1 - e) * 18).toFixed(2)}px)`
  tela.style.filter = filtro
  tela.style.opacity = fim ? "" : String(Math.min(1, rev * 2.5))
  tela.style.transform = fim ? "" : `scale(${1.15 - 0.15 * e})`
  if (reflexo) reflexo.style.filter = filtro
}

/**
 * A cada quadro, vê quais cartões cruzaram a borda: quem entra começa a
 * revelação (com um atraso sorteado de até 120 ms, como na prévia); quem
 * sai fica pronto para a próxima. Os que já estão à vista quando a faixa
 * monta não se revelam (a entrada deles é a da seção, use-entrada.ts). Sem
 * movimento ou em máquina fraca, nada disso roda.
 */
export function useRevelar({
  cartoesRef,
  faixaRef,
}: {
  cartoesRef: RefObject<(HTMLElement | null)[]>
  faixaRef: RefObject<Medidas & { grade: number; pos: number }>
}) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || maquinaLeve())
      return
    const estados = new Map<number, Estado>()
    const tique = () => {
      const faixa = faixaRef.current
      const cartoes = cartoesRef.current
      const total = cartoes.length
      if (!faixa.tela || !total) return
      const agora = performance.now()
      for (const [indice, cartao] of cartoes.entries()) {
        if (!cartao) continue
        const d =
          ((((indice - faixa.pos) % total) + total * 1.5) % total) - total / 2
        const visivel = Math.abs((d * passo(faixa)) / faixa.tela) < BORDA
        const estado = estados.get(indice)
        if (!estado) {
          estados.set(indice, { inicio: null, visivel })
          continue
        }
        // Na grade, todos já estão à vista: nada se revela.
        if (visivel && !estado.visivel && !faixa.grade)
          estado.inicio = agora + Math.random() * 120
        estado.visivel = visivel
        if (estado.inicio === null) continue
        const rev = Math.max((agora - estado.inicio) / DURACAO, 0)
        desfocar(cartao, Math.min(rev, 1))
        if (rev >= 1) estado.inicio = null
      }
    }
    gsap.ticker.add(tique)
    return () => gsap.ticker.remove(tique)
  }, [cartoesRef, faixaRef])
}
