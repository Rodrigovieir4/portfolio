"use client"

import Image from "next/image"
import { useRef } from "react"

import {
  type Caixa,
  type Montar,
  camada,
  carregar,
  movimentoReduzido,
  rgb,
  useTela,
} from "./retrato-tela"

/*
 * O retrato do Sobre (escolhido por ele em 29/12 entre 5 mocks, com a foto
 * do LinkedIn): um laser vinho varre a foto. Acima da linha, a foto; abaixo,
 * a mesma foto em pontilhado de 1 bit (Bayer 4×4), na cor do laser. Entra
 * com uma varredura de cima para baixo quando aparece na tela; com o mouse
 * (ou um toque), a linha segue o cursor; parado, refaz a varredura de
 * tempos em tempos. Sem movimento no sistema, fica a foto inteira, parada.
 *
 * A foto é reduzida uma vez só, em alta qualidade e no tamanho exato da
 * tela, e copiada pixel a pixel a cada quadro: reduzir a imagem grande a
 * cada quadro deixava a foto mole (pedido dele, 29/12).
 */

const FOTO = "/images/retrato-linkedin.webp"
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

/** O pedaço da foto que cabe na caixa, como `object-cover object-top`. */
function corte(img: HTMLImageElement, { h, w }: Caixa) {
  const sh = Math.min(img.height, (img.width * h) / w)
  const sw = (sh * w) / h
  return [(img.width - sw) / 2, 0, sw, sh] as const
}

/** A foto em pontos vinho, um por célula de PASSO px. */
function pontilhar(img: HTMLImageElement, caixa: Caixa) {
  const grade = { h: Math.ceil(caixa.h / PASSO), w: Math.ceil(caixa.w / PASSO) }
  const { ctx, tela } = camada(grade)
  ctx.drawImage(img, ...corte(img, caixa), 0, 0, grade.w, grade.h)
  const px = ctx.getImageData(0, 0, grade.w, grade.h).data
  const lum: number[] = []
  for (let o = 0; o < px.length; o += 4) {
    lum.push(
      0.2126 * (px[o] ?? 0) +
        0.7152 * (px[o + 1] ?? 0) +
        0.0722 * (px[o + 2] ?? 0),
    )
  }
  // A foto é escura: estica do 2º ao 98º percentil antes do limiar.
  const ordem = [...lum].sort((a, b) => a - b)
  const baixo = ordem[Math.floor(ordem.length * 0.02)] ?? 0
  const alto = ordem[Math.floor(ordem.length * 0.98)] ?? 255
  const saida = ctx.createImageData(grade.w, grade.h)
  const cor = [...rgb("vinho-claro"), 255]
  lum.forEach((v, i) => {
    const [x, y] = [i % grade.w, Math.floor(i / grade.w)]
    const limiar = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16
    // Expoente alto: fundo e blazer (escuros) quase somem, o rosto acende.
    if (Math.max(0, (v - baixo) / (alto - baixo)) ** 1.8 > limiar)
      saida.data.set(cor, i * 4)
  })
  ctx.putImageData(saida, 0, 0)
  return { grade, tela }
}

const montar: Montar = async (canvas, caixa) => {
  const ctx = canvas.getContext("2d")
  const img = await carregar(FOTO)
  if (!ctx) return () => undefined
  const pontos = pontilhar(img, caixa)
  const foto = await createImageBitmap(img, ...corte(img, caixa), {
    resizeHeight: canvas.height,
    resizeQuality: "high",
    resizeWidth: canvas.width,
  })
  const [r, g, b] = rgb("vinho-claro")
  const { h, w } = caixa
  const reduzido = movimentoReduzido()
  let linha = reduzido ? 1 : 0
  let antes = 0

  return (p) => {
    const dt = Math.min(0.05, p.t - antes)
    antes = p.t
    if (!reduzido) {
      const alvo = p.ativo ? p.y : piloto(p.t)
      linha += (alvo - linha) * (1 - Math.exp(-(p.ativo ? 12 : 20) * dt))
    }
    // A aproximação nunca chega a 1: perto do fim, a linha some de vez.
    const y = linha > 0.995 ? h : Math.max(0, linha) * h
    ctx.clearRect(0, 0, w, h)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(
      pontos.tela,
      0,
      0,
      pontos.grade.w * PASSO,
      pontos.grade.h * PASSO,
    )
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, w, y)
    ctx.clip()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(foto, 0, 0, canvas.width, canvas.height)
    ctx.restore()
    if (y <= 0 || y >= h) return
    const faixa = ctx.createLinearGradient(0, y - 18, 0, y + 18)
    faixa.addColorStop(0, "rgba(0, 0, 0, 0)")
    faixa.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.35)`)
    faixa.addColorStop(1, "rgba(0, 0, 0, 0)")
    ctx.fillStyle = faixa
    ctx.fillRect(0, y - 18, w, 36)
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`
    ctx.shadowColor = ctx.fillStyle
    ctx.shadowBlur = 14
    ctx.fillRect(0, y - 1, w, 2)
    ctx.shadowBlur = 0
  }
}

export function RetratoScanner({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useTela(ref, montar)
  return (
    <>
      <canvas
        ref={ref}
        role="img"
        aria-label={alt}
        className="absolute inset-0 size-full touch-pan-y"
      />
      {/* Sem JavaScript, fica a foto parada. */}
      <noscript>
        <Image
          src={FOTO}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 360px, 90vw"
          className="object-cover object-top"
        />
      </noscript>
    </>
  )
}
