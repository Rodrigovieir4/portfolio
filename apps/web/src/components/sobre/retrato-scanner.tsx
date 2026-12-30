"use client"
/* eslint-disable
  no-param-reassign,
  @typescript-eslint/max-params
  -- mock de 29/12: sai quando ele escolher; o escolhido volta ao padrão */

import { useRef } from "react"

import {
  type Montar,
  camada,
  carregar,
  cobrir,
  FOTO,
  movimentoReduzido,
  rgb,
  seguir,
  useTela,
} from "./retrato-tela"

/*
 * Mock 3: um laser vinho varre o retrato. Acima da linha, a foto; abaixo,
 * a mesma foto em pontilhado de 1 bit (Bayer 4×4), na cor do laser. Entra
 * com uma varredura de cima para baixo; com o mouse, a linha segue o
 * cursor; parado, refaz a varredura de tempos em tempos.
 */

const PASSO = 3
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const INTRO = 1.6
const CICLO = 9

const suave = (t: number) => t * t * (3 - 2 * t)

/** Onde a linha fica sem mouse: entrada, descanso e a varredura que volta. */
function piloto(t: number) {
  if (t < INTRO) return suave(t / INTRO)
  const c = (t - INTRO) % CICLO
  if (c < 6) return 1
  if (c < 7.2) return 1 - suave((c - 6) / 1.2)
  return suave(Math.min(1, (c - 7.2) / 1.6))
}

const montar: Montar = async (ctx, w, h) => {
  const img = await carregar(FOTO)
  const cols = Math.ceil(w / PASSO)
  const linhas = Math.ceil(h / PASSO)
  const amostra = camada(cols, linhas)
  cobrir(amostra.ctx, img, cols, linhas)
  const px = amostra.ctx.getImageData(0, 0, cols, linhas).data
  const pontos = camada(cols, linhas)
  const saida = pontos.ctx.createImageData(cols, linhas)
  const [r, g, b] = rgb("vinho-claro")
  for (let i = 0; i < cols * linhas; i++) {
    const o = i * 4
    const lum =
      (0.2126 * (px[o] ?? 0) +
        0.7152 * (px[o + 1] ?? 0) +
        0.0722 * (px[o + 2] ?? 0)) /
      255
    const forca = Math.min(1, (lum - 0.05) * 1.8)
    const [x, y] = [i % cols, Math.floor(i / cols)]
    const limiar = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16
    if (forca <= limiar) continue
    saida.data.set([r, g, b, 255], o)
  }
  pontos.ctx.putImageData(saida, 0, 0)

  const cor = `rgb(${r}, ${g}, ${b})`
  let linha = movimentoReduzido() ? 1 : 0
  let antes = 0

  return (p) => {
    const dt = Math.min(0.05, p.t - antes)
    antes = p.t
    if (!movimentoReduzido()) {
      linha = seguir(linha, p.ativo ? p.y : piloto(p.t), dt, p.ativo ? 12 : 20)
    }
    const y = Math.max(0, Math.min(1, linha)) * h
    ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(pontos.tela, 0, 0, cols * PASSO, linhas * PASSO)
    ctx.imageSmoothingEnabled = true
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, y)
    ctx.clip()
    cobrir(ctx, img, w, h)
    ctx.restore()
    if (y <= 0 || y >= h) return
    const faixa = ctx.createLinearGradient(0, y - 18, 0, y + 18)
    faixa.addColorStop(0, "rgba(0, 0, 0, 0)")
    faixa.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.35)`)
    faixa.addColorStop(1, "rgba(0, 0, 0, 0)")
    ctx.fillStyle = faixa
    ctx.fillRect(0, y - 18, w, 36)
    ctx.fillStyle = cor
    ctx.shadowColor = cor
    ctx.shadowBlur = 14
    ctx.fillRect(0, y - 1, w, 2)
    ctx.shadowBlur = 0
  }
}

export function RetratoScanner({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useTela(ref, montar)
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={alt}
      className="absolute inset-0 size-full bg-card"
    />
  )
}
