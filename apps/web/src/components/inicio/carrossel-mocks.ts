import { useSyncExternalStore } from "react"

/**
 * Modos de animação da galeria de casos, para o Rodrigo escolher (09/12).
 * Troca pelo endereço: `?carrossel=curva` (a atual), `plano`, `capas`,
 * `roda`, `pilha` ou `anel`. Escolhido um, os outros saem deste arquivo.
 */

/** Um cartão a `d` posições do centro (contínuo; negativo à esquerda). */
interface Lugar {
  d: number
  /** Tela de computador: as curvas podem ser mais fortes. */
  largo: boolean
  /** Largura de um cartão, em px. */
  largura: number
}

interface Pose {
  opacidade: number
  transform: string
}

/** Some aos poucos de `de` até `ate` posições do centro. */
const sumir = (a: number, [de, ate]: [number, number]) =>
  Math.min(1, Math.max(0, 1 - (a - de) / (ate - de)))

/** O lado de dentro de um cilindro: os de fora chegam perto e sobem. */
function curva({ d, largo, largura }: Lugar): Pose {
  const c = largo ? 1 : 0.45
  const x = d * largura * 1.06
  return {
    opacidade: 1,
    transform: `translate3d(${x}px, ${-c * 9 * d * d}px, ${c * 30 * d * d}px) rotateY(${-d * c * 9}deg)`,
  }
}

/** Uma fileira reta: o do centro maior, os de fora menores e apagando. */
function plano({ d, largura }: Lugar): Pose {
  const a = Math.abs(d)
  const escala = 1 - 0.16 * Math.min(a, 1)
  const x =
    Math.sign(d) *
    (Math.min(a, 1) * largura * 0.98 + Math.max(a - 1, 0) * largura * 0.9)
  return {
    opacidade: sumir(a, [2.5, 4]),
    transform: `translate3d(${x}px, 0, 0) scale(${escala})`,
  }
}

/** Capas de disco: os de fora viram de lado e se encostam. */
function capas({ d, largura }: Lugar): Pose {
  const a = Math.abs(d)
  const lado = Math.sign(d)
  const perto = Math.min(a, 1)
  const x =
    lado * (perto * largura * 0.78 + Math.max(a - 1, 0) * largura * 0.34)
  return {
    opacidade: sumir(a, [3.5, 5]),
    transform: `translate3d(${x}px, 0, ${-perto * largura * 0.55 - a * 12}px) rotateY(${-lado * perto * 55}deg)`,
  }
}

/** Uma roda que gira em volta de um eixo lá embaixo: os de fora descem. */
function roda({ d, largura }: Lugar): Pose {
  const raio = largura * 6
  const graus = d * 10.3
  return {
    opacidade: sumir(Math.abs(d), [1.5, 2.8]),
    transform: `translateY(${raio}px) rotate(${graus}deg) translateY(${-raio}px)`,
  }
}

/** Um maço: o do centro na frente, os outros atrás, em leque e mais fundo. */
function pilha({ d, largura }: Lugar): Pose {
  const a = Math.abs(d)
  const lado = Math.sign(d)
  const x =
    lado * (Math.min(a, 1) * largura * 0.5 + Math.max(a - 1, 0) * largura * 0.2)
  return {
    opacidade: sumir(a, [3, 4.5]),
    transform: `translate3d(${x}px, 0, ${-a * largura * 0.32}px) rotateZ(${d * 2}deg)`,
  }
}

/** Um anel visto de fora: os cartões dão a volta e somem atrás. */
function anel({ d, largura }: Lugar): Pose {
  const passo = 24
  const raio = (largura * 0.56) / Math.tan(((passo / 2) * Math.PI) / 180)
  return {
    opacidade: sumir(Math.abs(d), [2.2, 3.6]),
    transform: `translateZ(${-raio}px) rotateY(${d * passo}deg) translateZ(${raio}px)`,
  }
}

export const MODOS = { anel, capas, curva, pilha, plano, roda }
export type Modo = keyof typeof MODOS

const semAviso = () => () => {}
function modoDoEndereco(): Modo {
  const pedido = new URLSearchParams(location.search).get("carrossel") ?? ""
  return pedido in MODOS ? (pedido as Modo) : "curva"
}

/** O modo pedido pelo endereço; no servidor, a curva. */
export const useModoCarrossel = () =>
  useSyncExternalStore(semAviso, modoDoEndereco, () => "curva" as const)
