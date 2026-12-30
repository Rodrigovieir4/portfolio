import { type RefObject, useEffect } from "react"

import { corDoToken } from "./cena"

/*
 * Motor do retrato do Sobre em canvas: tamanho na densidade da tela,
 * ponteiro de 0 a 1, laço só com o retrato visível (o relógio começa na
 * primeira vez que ele aparece) e piloto automático quando ninguém mexe,
 * porque no celular não há hover.
 */

export type Caixa = { h: number; w: number }

export type Ponteiro = {
  /** Mexeram no retrato nos últimos 2 s (senão, vale o piloto). */
  ativo: boolean
  /** Segundos desde que o retrato apareceu. */
  t: number
  y: number
}

export type Quadro = (p: Ponteiro) => void
export type Montar = (
  canvas: HTMLCanvasElement,
  caixa: Caixa,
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

/** Um canvas solto, para pré-desenhar camadas. */
export function camada({ h, w }: Caixa) {
  const tela = document.createElement("canvas")
  tela.width = Math.max(1, Math.round(w))
  tela.height = Math.max(1, Math.round(h))
  const ctx = tela.getContext("2d", { willReadFrequently: true })
  if (!ctx) throw new Error("canvas 2d indisponível")
  ctx.imageSmoothingQuality = "high"
  return { ctx, tela }
}

/** A cor do token como [r, g, b]. */
export function rgb(token: string): [number, number, number] {
  const [r = 0, g = 0, b = 0] = (corDoToken(token).match(/\d+/g) ?? []).map(
    Number,
  )
  return [r, g, b]
}

export const movimentoReduzido = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

/** O canvas na densidade da tela (até 3×); devolve a caixa em px CSS. */
function ajustar(canvas: HTMLCanvasElement): Caixa {
  const dpr = Math.min(devicePixelRatio, 3)
  const caixa = { h: canvas.clientHeight, w: canvas.clientWidth }
  // eslint-disable-next-line no-param-reassign -- o canvas segue a caixa
  canvas.width = Math.round(caixa.w * dpr)
  // eslint-disable-next-line no-param-reassign -- o canvas segue a caixa
  canvas.height = Math.round(caixa.h * dpr)
  canvas.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0)
  return caixa
}

export function useTela(
  ref: RefObject<HTMLCanvasElement | null>,
  montar: Montar,
) {
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const p: Ponteiro = { ativo: false, t: 0, y: 1 }
    const estado = { inicio: -1, toque: -Infinity, visivel: false, vivo: true }
    let quadro: Quadro | undefined
    let pedido = 0

    async function medir() {
      if (!canvas) return
      const novo = await montar(canvas, ajustar(canvas))
      if (!estado.vivo) return
      quadro = novo
      if (movimentoReduzido()) quadro(p)
    }

    function mexer(evento: PointerEvent) {
      if (!canvas) return
      const caixa = canvas.getBoundingClientRect()
      p.y = (evento.clientY - caixa.top) / caixa.height
      estado.toque = performance.now()
    }

    function laco(agora: number) {
      pedido = requestAnimationFrame(laco)
      if (!quadro || !estado.visivel) return
      if (estado.inicio < 0) estado.inicio = agora
      p.t = (agora - estado.inicio) / 1000
      p.ativo = agora - estado.toque < 2000
      quadro(p)
    }

    const tamanho = new ResizeObserver(() => void medir())
    const olho = new IntersectionObserver(([e]) => {
      estado.visivel = e?.isIntersecting ?? true
    })
    tamanho.observe(canvas)
    olho.observe(canvas)
    canvas.addEventListener("pointermove", mexer)
    canvas.addEventListener("pointerdown", mexer)
    if (!movimentoReduzido()) pedido = requestAnimationFrame(laco)

    return () => {
      estado.vivo = false
      cancelAnimationFrame(pedido)
      tamanho.disconnect()
      olho.disconnect()
      canvas.removeEventListener("pointermove", mexer)
      canvas.removeEventListener("pointerdown", mexer)
    }
  }, [ref, montar])
}
