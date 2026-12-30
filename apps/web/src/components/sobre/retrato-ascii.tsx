"use client"
/* eslint-disable
  no-param-reassign,
  @typescript-eslint/max-params,
  max-lines-per-function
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
 * Mock 2: o retrato vira texto de terminal (Geist Mono), do escuro ao claro
 * pela rampa de caracteres, em vinho e branco. Ao entrar, os caracteres se
 * decodificam linha a linha; uma lente segue o mouse e mostra a foto de
 * verdade por baixo. Sem mouse, a lente passeia pelo rosto.
 */

const RAMPA = " .·:-=+*#%@"
const RECORTE = "/images/retrato-nitido.webp"
const ALTURA = 8
const INTRO = 1.6

function misturar(a: number[], b: number[], t: number) {
  return a.map((v, i) => Math.round(v + ((b[i] ?? 0) - v) * t))
}

/** Brilho de cada célula; fora da figura (recorte transparente), -1. */
function brilhos(px: Uint8ClampedArray) {
  const lum = []
  for (let o = 0; o < px.length; o += 4) {
    const cor =
      0.2126 * (px[o] ?? 0) +
      0.7152 * (px[o + 1] ?? 0) +
      0.0722 * (px[o + 2] ?? 0)
    lum.push((px[o + 3] ?? 0) < 128 ? -1 : cor / 255)
  }
  // A foto é escura: estica do 3º ao 97º percentil da própria figura.
  const figura = lum.filter((v) => v >= 0).sort((a, b) => a - b)
  const baixo = figura[Math.floor(figura.length * 0.03)] ?? 0
  const alto = figura[Math.floor(figura.length * 0.97)] ?? 1
  return lum.map((v) =>
    v < 0 ? -1 : Math.min(1, Math.max(0, (v - baixo) / (alto - baixo))),
  )
}

const montar: Montar = async (ctx, w, h) => {
  const [img, recorte] = await Promise.all([carregar(FOTO), carregar(RECORTE)])
  await document.fonts.ready
  const fonte = `${ALTURA}px ${getComputedStyle(ctx.canvas).fontFamily}`
  const largura = ALTURA * 0.6
  const cols = Math.floor(w / largura)
  const linhas = Math.floor(h / ALTURA)
  const amostra = camada(cols, linhas)
  // O recorte é a mesma foto com 104 px a mais à direita: o mesmo corte.
  const [sw, sh] = [img.width, Math.min(img.height, (img.width * h) / w)]
  amostra.ctx.drawImage(recorte, 0, 0, sw, sh, 0, 0, cols, linhas)
  const forcas = brilhos(amostra.ctx.getImageData(0, 0, cols, linhas).data)
  const [vinho, branco] = [rgb("vinho-claro"), rgb("foreground")]

  const celulas = forcas.map((bruta, i) => {
    // Dentro da figura nunca some de todo: a camiseta preta vira pontos.
    const forca = bruta < 0 ? 0 : 0.12 + 0.88 * bruta ** 1.2
    const [r, g, b] = misturar(vinho, branco, forca)
    return {
      cor: `rgba(${r}, ${g}, ${b}, ${0.35 + 0.65 * forca})`,
      letra: RAMPA[Math.round(forca * (RAMPA.length - 1))] ?? " ",
      // Quando a célula assenta: de cima para baixo, com um pouco de sorte.
      pousa: (Math.floor(i / cols) / linhas) * 0.9 + Math.random() * 0.5,
    }
  })

  const dpr = ctx.getTransform().a
  const arte = camada(w * dpr, h * dpr)
  arte.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  function escrever(alvo: CanvasRenderingContext2D, tempo: number) {
    alvo.font = fonte
    alvo.textBaseline = "top"
    celulas.forEach(({ cor, letra, pousa }, i) => {
      const assentou = tempo >= pousa
      const sorteada = RAMPA[1 + Math.floor(Math.random() * (RAMPA.length - 1))]
      const texto = assentou ? letra : (sorteada ?? "")
      if (texto === " ") return
      alvo.fillStyle = assentou ? cor : "rgba(231, 94, 112, 0.25)"
      alvo.fillText(texto, (i % cols) * largura, Math.floor(i / cols) * ALTURA)
    })
  }
  escrever(arte.ctx, Infinity)

  const fimIntro = movimentoReduzido() ? 0 : INTRO
  const lente = { x: 0.5, y: 0.32 }
  let antes = 0

  return (p) => {
    const dt = Math.min(0.05, p.t - antes)
    antes = p.t
    ctx.clearRect(0, 0, w, h)
    if (p.t < fimIntro) {
      escrever(ctx, p.t)
      return
    }
    ctx.drawImage(arte.tela, 0, 0, w, h)
    const alvo = p.ativo
      ? p
      : {
          x: 0.5 + 0.16 * Math.sin(p.t * 0.6),
          y: 0.3 + 0.1 * Math.sin(p.t * 0.9),
        }
    lente.x = seguir(lente.x, alvo.x, dt, 10)
    lente.y = seguir(lente.y, alvo.y, dt, 10)
    const raio = w * 0.2
    ctx.save()
    ctx.beginPath()
    ctx.arc(lente.x * w, lente.y * h, raio, 0, Math.PI * 2)
    ctx.clip()
    cobrir(ctx, img, w, h)
    ctx.restore()
    ctx.strokeStyle = `rgb(${vinho.join(", ")})`
    ctx.lineWidth = 1.5
    ctx.shadowColor = ctx.strokeStyle
    ctx.shadowBlur = 12
    ctx.stroke()
    ctx.shadowBlur = 0
  }
}

export function RetratoAscii({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useTela(ref, montar)
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={alt}
      className="absolute inset-0 size-full bg-card font-mono"
    />
  )
}
