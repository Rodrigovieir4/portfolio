/* eslint-disable
  @typescript-eslint/max-params,
  max-lines-per-function
  -- mock de 29/12: sai quando ele escolher; o escolhido volta ao padrão */
import { type RefObject, useEffect } from "react"

import { corDoToken } from "./cena"

/*
 * O que os mocks de retrato em canvas dividem: tamanho com a densidade da
 * tela, ponteiro de 0 a 1, laço só com a foto visível e um piloto
 * automático para quando ninguém mexe (no celular não há hover).
 */

export const FOTO = "/images/retrato-sobre.webp"

export type Ponteiro = {
  /** Mexeram no retrato nos últimos 2 s (senão, vale o piloto). */
  ativo: boolean
  /** Segundos desde a montagem. */
  t: number
  x: number
  y: number
}

export type Quadro = (p: Ponteiro) => void
export type Montar = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
) => Promise<Quadro>

const fotos = new Map<string, Promise<HTMLImageElement>>()

export function carregar(src: string) {
  let foto = fotos.get(src)
  if (!foto) {
    foto = new Promise((resolver, falhar) => {
      const img = new Image()
      img.onload = () => resolver(img)
      img.onerror = falhar
      img.src = src
    })
    fotos.set(src, foto)
  }
  return foto
}

/** Desenha como `object-cover object-top`. */
export function cobrir(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
) {
  const sh = Math.min(img.height, (img.width * h) / w)
  const sw = (sh * w) / h
  ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, 0, 0, w, h)
}

/** Um canvas solto do tamanho dado, para pré-desenhar camadas. */
export function camada(w: number, h: number) {
  const tela = document.createElement("canvas")
  tela.width = Math.max(1, Math.round(w))
  tela.height = Math.max(1, Math.round(h))
  const ctx = tela.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("canvas 2d indisponível")
  return { ctx, tela }
}

/** A cor do token como [r, g, b]. */
export function rgb(token: string): [number, number, number] {
  const [r = 0, g = 0, b = 0] = (corDoToken(token).match(/\d+/g) ?? []).map(
    Number,
  )
  return [r, g, b]
}

/** Aproxima `atual` de `alvo` sem depender da taxa de quadros. */
export function seguir(atual: number, alvo: number, dt: number, rapidez = 8) {
  return atual + (alvo - atual) * (1 - Math.exp(-rapidez * dt))
}

export const movimentoReduzido = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

export function useTela(
  ref: RefObject<HTMLCanvasElement | null>,
  montar: Montar,
) {
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const inicio = performance.now()
    const p: Ponteiro = { ativo: false, t: 0, x: 0.5, y: 0.35 }
    let quadro: Quadro | undefined
    let ultimoToque = -Infinity
    let visivel = true
    let pedido = 0
    let vivo = true

    async function medir() {
      if (!canvas || !ctx) return
      const dpr = Math.min(devicePixelRatio, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const novo = await montar(ctx, w, h)
      if (!vivo) return
      quadro = novo
      if (movimentoReduzido()) quadro(p)
    }

    function mexer(evento: PointerEvent) {
      if (!canvas) return
      const caixa = canvas.getBoundingClientRect()
      p.x = (evento.clientX - caixa.left) / caixa.width
      p.y = (evento.clientY - caixa.top) / caixa.height
      ultimoToque = performance.now()
    }

    function laco(agora: number) {
      pedido = requestAnimationFrame(laco)
      if (!quadro || !visivel) return
      p.t = (agora - inicio) / 1000
      p.ativo = agora - ultimoToque < 2000
      quadro(p)
    }

    const tamanho = new ResizeObserver(() => void medir())
    tamanho.observe(canvas)
    const olho = new IntersectionObserver(([e]) => {
      visivel = e?.isIntersecting ?? true
    })
    olho.observe(canvas)
    canvas.addEventListener("pointermove", mexer)
    canvas.addEventListener("pointerdown", mexer)
    if (!movimentoReduzido()) pedido = requestAnimationFrame(laco)

    return () => {
      vivo = false
      cancelAnimationFrame(pedido)
      tamanho.disconnect()
      olho.disconnect()
      canvas.removeEventListener("pointermove", mexer)
      canvas.removeEventListener("pointerdown", mexer)
    }
  }, [ref, montar])
}
