import type { useLenis } from "@portfolio/ui"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

import { areaDeRolagem } from "./rolagem"

/*
 * Rolagem até um ponto do início sem travar nas seções presas (pedido do
 * Rodrigo, 30/12: "a animação da tela rolando, só que sem travar nas partes
 * que travaria numa rolagem normal"). Antes, a marca e o "Falar comigo"
 * saltavam direto (28/11), porque rolar suave parava a tela no sobre e nos
 * casos enquanto o GSAP gastava a trava. Agora a viagem conta só a
 * distância que a tela de fato anda: cada trecho preso passa num relance
 * (a seção presa fica no mesmo lugar da tela durante a trava, então o
 * movimento segue contínuo) e o resto rola com aceleração e freio.
 */

type Lenis = NonNullable<ReturnType<ReturnType<typeof useLenis>>>
type Trecho = readonly [number, number]

/** Quanto de cada trava sobra na viagem: um relance, não um salto seco. */
const RELANCE = 0.06

/** Os trechos de rolagem em que alguma seção fica presa, em ordem. */
function trechosPresos(): Trecho[] {
  return ScrollTrigger.getAll()
    .filter((gatilho) => gatilho.pin)
    .map((gatilho) => [gatilho.start, gatilho.end] as const)
    .sort((a, b) => a[0] - b[0])
}

/** Da rolagem real para a distância que a tela anda (travas encolhidas). */
export function paraVisivel(y: number, trechos: Trecho[]) {
  let visivel = y
  for (const [inicio, fim] of trechos) {
    const dentro = Math.min(Math.max(y - inicio, 0), fim - inicio)
    visivel -= dentro * (1 - RELANCE)
  }
  return visivel
}

/** O caminho de volta: da distância visível para a rolagem real. */
export function paraReal(visivel: number, trechos: Trecho[]) {
  let y = visivel
  for (const [inicio, fim] of trechos) {
    if (y <= inicio) break
    const curto = (fim - inicio) * RELANCE
    if (y < inicio + curto) return inicio + (y - inicio) / RELANCE
    y += fim - inicio - curto
  }
  return y
}

let viagem: gsap.core.Tween | undefined

/** Roda, toque ou tecla do visitante cancelam a viagem: a mão dele manda. */
const INTERRUPCOES = ["wheel", "touchstart", "keydown"] as const

function cancelar() {
  viagem?.kill()
}

/**
 * Rola a área do site até `alvo()` (lido de novo no fim, caso algo tenha
 * crescido no caminho). Com menos movimento pedido, salta direto.
 */
export function rolarAte(lenis: Lenis | null, alvo: () => number) {
  const area = areaDeRolagem()
  const pular = (y: number) => {
    if (lenis) lenis.scrollTo(y, { force: true, immediate: true })
    else (area ?? window).scrollTo({ behavior: "instant", top: y })
  }
  cancelar()
  if (!area || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pular(alvo())
    return
  }
  const trechos = trechosPresos()
  const estado = { v: paraVisivel(area.scrollTop, trechos) }
  const destino = paraVisivel(alvo(), trechos)
  const soltar = () => {
    for (const nome of INTERRUPCOES) removeEventListener(nome, cancelar)
  }
  for (const nome of INTERRUPCOES)
    addEventListener(nome, cancelar, { once: true, passive: true })
  viagem = gsap.to(estado, {
    // Mais rápida a pedido dele (30/12): era de 0,7 a 1,6 s.
    duration: gsap.utils.clamp(
      0.45,
      1,
      0.35 + Math.abs(destino - estado.v) / 9000,
    ),
    ease: "power3.inOut",
    onComplete: () => {
      pular(alvo())
      soltar()
    },
    onInterrupt: soltar,
    onUpdate: () => pular(paraReal(estado.v, trechos)),
    v: destino,
  })
}
