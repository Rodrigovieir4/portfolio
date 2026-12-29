"use client"

import {
  type RefObject,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react"

import { aguentaShader } from "../inicio/capacidade"

/* Peças dos CTAs com WebGL (vidro, crachá e seda). */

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

/** Se o elemento está perto da tela; a cena só roda enquanto estiver. */
export function useNaTela(alvo: RefObject<HTMLElement | null>) {
  const [naTela, setNaTela] = useState(false)
  useEffect(() => {
    const el = alvo.current
    if (!el) return
    const observador = new IntersectionObserver(
      ([entrada]) => setNaTela(Boolean(entrada?.isIntersecting)),
      { rootMargin: "200px 0px" },
    )
    observador.observe(el)
    return () => observador.disconnect()
  }, [alvo])
  return naTela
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

/** A família de fontes que o CSS aplicou (o next/font gera o nome). */
export function familia(variavel: "--font-geist-mono" | "--font-geist") {
  const raiz = getComputedStyle(document.documentElement)
  return raiz.getPropertyValue(variavel).trim() || "sans-serif"
}

/** O canvas 2D só desenha com a fonte certa depois que ela carregou. */
export function useFontesProntas() {
  const [prontas, setProntas] = useState(false)
  useEffect(() => {
    let vivo = true
    const fontes = [
      `600 100px ${familia("--font-geist")}`,
      `400 100px ${familia("--font-geist-mono")}`,
    ]
    void Promise.all(fontes.map((f) => document.fonts.load(f))).then(
      () => vivo && setProntas(true),
    )
    return () => {
      vivo = false
    }
  }, [])
  return prontas
}
