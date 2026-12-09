import { useSyncExternalStore } from "react"

import { maquinaLeve } from "./capacidade"
import { type Curva, type Medidas, CURVA_PREVIA, passo } from "./faixa-curva"

/**
 * Variações da galeria de casos atual (a da prévia do Jainil) para o Rodrigo
 * comparar (09/12: "ainda não gostei totalmente, mas não sei dizer o quê").
 * Todas mantêm a faixa que dá a volta, os rótulos em cima, a numeração, a
 * revelação em blocos, as setas e a rolagem; muda a forma ou um efeito.
 * Troca pelo endereço: `?galeria=foco`, `reflexo`, `paisagem`, `cilindro`
 * ou `panorama`; sem nada, a atual. Escolhida uma, as outras saem.
 */

/** O que um efeito troca num cartão, no lugar do translate e sem filtro. */
export interface Extra {
  filtro?: string
  transform?: string
}

/** Recebe a distância ao centro (`d`) e o `x` já calculado pela forma. */
export type Efeito = (
  posicao: { d: number; x: number },
  medidas: Medidas,
) => Extra

export interface Variante {
  /** As medidas do palco: largura e proporção do cartão, folgas. */
  classe: string
  curva: Curva
  efeito?: Efeito
  /** Reflexo de cada tela embaixo dela, como num chão de vidro. */
  reflexo?: boolean
}

const TOPO = "[--topo:3rem] lg:[--topo:4rem]"
const RETRATO = `${TOPO} [--cartao:70vw] [--proporcao:1.43] lg:[--cartao:20vw]`
const SEM_FOLGA = "[--escala:1] [--extra:1rem]"

let leve: boolean | undefined
const ehLeve = () => (leve ??= maquinaLeve())

/** Foco: o do centro cresce e os de fora encolhem, escurecem e desfocam. */
const foco: Efeito = ({ d, x }, { largura }) => {
  const k = Math.min(1, Math.abs(d))
  const afasta = Math.sign(d) * largura * 0.09 * k
  const desfoque = ehLeve() ? "" : `blur(${(k * 4).toFixed(2)}px) `
  return {
    filtro: k ? `${desfoque}brightness(${(1 - 0.4 * k).toFixed(3)})` : "",
    transform: `translate3d(${x + afasta}px, 0, 0) scale(${1.18 - 0.18 * k})`,
  }
}

/** Ângulo entre um cartão e o seguinte no cilindro, em radianos. */
const ARCO = 0.26

/** Cilindro: os cartões numa parede curva de verdade, em volta de quem vê. */
const cilindro: Efeito = ({ d }, medidas) => {
  const raio = passo(medidas) / ARCO
  const angulo = d * ARCO
  const x = raio * Math.sin(angulo)
  const z = raio * (1 - Math.cos(angulo))
  return { transform: `translate3d(${x}px, 0, ${z}px) rotateY(${-angulo}rad)` }
}

export const VARIANTES = {
  cilindro: {
    classe: `${RETRATO} ${SEM_FOLGA} perspective-distant`,
    curva: { ...CURVA_PREVIA, encurta: 0, sobe: 0 },
    efeito: cilindro,
  },
  foco: {
    classe: `${RETRATO} [--escala:1.18] [--extra:1rem]`,
    curva: CURVA_PREVIA,
    efeito: foco,
  },
  panorama: {
    classe: `${TOPO} ${SEM_FOLGA} [--cartao:42vw] [--proporcao:1.43] lg:[--cartao:13vw]`,
    curva: { aperto: 1.25, encurta: 0.38, proporcao: 1.43, sobe: 0.1 },
  },
  paisagem: {
    classe: `${TOPO} ${SEM_FOLGA} [--cartao:84vw] [--proporcao:0.625] lg:[--cartao:30vw]`,
    curva: { ...CURVA_PREVIA, proporcao: 0.625 },
  },
  previa: { classe: `${RETRATO} ${SEM_FOLGA}`, curva: CURVA_PREVIA },
  reflexo: {
    classe: `${RETRATO} [--escala:1] [--extra:6rem]`,
    curva: CURVA_PREVIA,
    reflexo: true,
  },
} satisfies Record<string, Variante>

export type NomeVariante = keyof typeof VARIANTES

const semAviso = () => () => {}
function doEndereco(): NomeVariante {
  const pedida = new URLSearchParams(location.search).get("galeria") ?? ""
  return pedida in VARIANTES ? (pedida as NomeVariante) : "previa"
}

const noServidor = (): NomeVariante => "previa"

/** A variante pedida pelo endereço; no servidor, a atual. */
export const useVariante = (): Variante =>
  VARIANTES[useSyncExternalStore(semAviso, doEndereco, noServidor)]
