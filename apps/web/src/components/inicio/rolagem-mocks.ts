import { useSyncExternalStore } from "react"

/**
 * Efeitos da galeria de casos enquanto ela anda (arrastar, roda, setas ou a
 * passagem sozinha), para o Rodrigo escolher (09/12). Troca pelo endereço:
 * `?rolagem=inclinar`, `curvar`, `rastro`, `cromatico` ou `recuar`; sem
 * nada, `nenhum`. Escolhido um, os outros saem deste arquivo.
 *
 * Cada efeito recebe a distância do cartão ao centro (`d`) e a velocidade da
 * faixa, suavizada e normalizada de -1 a 1 (`n`; positiva quando os cartões
 * vão para a esquerda), e devolve o que somar ao transform e ao filter.
 */
export interface Extra {
  /** Antes do transform do cartão: age sobre a faixa toda. */
  antes?: string
  /** Depois do transform do cartão: age sobre o cartão, no lugar dele. */
  depois?: string
  filtro?: string
}

interface Rolagem {
  cartao: (d: number, n: number) => Extra
  /** Uma vez por quadro, antes dos cartões. */
  quadro?: (n: number) => void
}

const limitar = (x: number, teto: number) => Math.max(-teto, Math.min(teto, x))

/** Os cartões se inclinam para trás, como se o vento os empurrasse. */
const inclinar: Rolagem = {
  cartao: (_d, n) => ({ depois: `skewX(${-n * 10}deg)` }),
}

/** A fileira se curva em volta do centro enquanto anda e volta reta. */
const curvar: Rolagem = {
  cartao: (d, n) => ({
    depois: `translateZ(${-Math.abs(n) * 90}px) rotateY(${limitar(-d * n * 18, 35)}deg)`,
  }),
}

/** Rastro de movimento: um desfoque só na horizontal, como numa foto. */
const rastro: Rolagem = {
  cartao: (_d, n) =>
    n === 0
      ? {}
      : {
          depois: `scaleX(${1 + Math.abs(n) * 0.06})`,
          filtro: "url(#rastro-casos)",
        },
  quadro: (n) => {
    document
      .querySelector("#rastro-casos-blur")
      ?.setAttribute("stdDeviation", `${Math.abs(n) * 14} 0`)
  },
}

/** As bordas se separam em vinho e ciano, como uma imagem tremida. */
const cromatico: Rolagem = {
  cartao: (_d, n) =>
    n === 0
      ? {}
      : {
          filtro: `drop-shadow(${n * 10}px 0 color-mix(in oklch, var(--color-vinho-claro) 75%, transparent)) drop-shadow(${-n * 10}px 0 rgb(90 200 255 / 0.5))`,
        },
}

/** A faixa toda se afasta um pouco enquanto anda e volta ao parar. */
const recuar: Rolagem = {
  cartao: (_d, n) => ({ antes: `scale(${1 - Math.abs(n) * 0.14})` }),
}

const nenhum: Rolagem = { cartao: () => ({}) }

export const ROLAGENS = { cromatico, curvar, inclinar, nenhum, rastro, recuar }
export type ModoRolagem = keyof typeof ROLAGENS

const semAviso = () => () => {}
function rolagemDoEndereco(): ModoRolagem {
  const pedido = new URLSearchParams(location.search).get("rolagem") ?? ""
  return pedido in ROLAGENS ? (pedido as ModoRolagem) : "nenhum"
}

/** O efeito pedido pelo endereço; no servidor, nenhum. */
export const useRolagem = () =>
  useSyncExternalStore(semAviso, rolagemDoEndereco, () => "nenhum" as const)
