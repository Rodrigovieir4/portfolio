"use client"

import { useSyncExternalStore } from "react"

import { aguentaShader } from "../inicio/capacidade"

/* Peças do fundo de seda do CTA do Sobre. */

let pode: boolean | undefined

/** WebGL só com placa de vídeo e para quem não pediu menos movimento. */
function calcular() {
  pode ??=
    !matchMedia("(prefers-reduced-motion: reduce)").matches && aguentaShader()
  return pode
}

const nada = () => () => undefined

/** No servidor é falso: a versão sem WebGL nasce no HTML e é a reserva. */
export function usePodeWebGL() {
  return useSyncExternalStore(nada, calcular, () => false)
}

/**
 * A cor de um token do tema em rgb(). Os tokens são oklch, que o three não
 * lê; o canvas 2D converte.
 */
export function corDoToken(nome: string) {
  const raiz = getComputedStyle(document.documentElement)
  const valor = raiz.getPropertyValue(`--color-${nome}`).trim()
  const pincel = document.createElement("canvas").getContext("2d", {
    willReadFrequently: true,
  })
  if (!pincel || !valor) return "rgb(128, 128, 128)"
  pincel.fillStyle = valor
  pincel.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = pincel.getImageData(0, 0, 1, 1).data
  return `rgb(${r}, ${g}, ${b})`
}
