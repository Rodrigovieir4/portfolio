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
  rgb,
  seguir,
  useTela,
} from "./retrato-tela"

/*
 * Mock 4: o retrato no escuro e o cursor como uma luz vinho que o acende.
 * A parte iluminada é a foto inteira, com o tom do laser nas bordas da
 * luz. Sem mouse, a luz passeia devagar pelo rosto e pelos braços. Com a
 * versão reiluminada do Higgsfield (cotada, esperando o ok), a luz ficaria
 * de verdade na pele, em vez do tom por cima.
 */

const montar: Montar = async (ctx, w, h) => {
  const img = await carregar(FOTO)
  const dpr = ctx.getTransform().a
  const luz = camada(w * dpr, h * dpr)
  luz.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const [r, g, b] = rgb("vinho-claro")
  const foco = { x: 0.5, y: 0.3 }
  let antes = 0

  return (p) => {
    const dt = Math.min(0.05, p.t - antes)
    antes = p.t
    const alvo = p.ativo
      ? p
      : {
          x: 0.5 + 0.2 * Math.sin(p.t * 0.45),
          y: 0.42 + 0.2 * Math.sin(p.t * 0.7 + 1),
        }
    foco.x = seguir(foco.x, alvo.x, dt, 6)
    foco.y = seguir(foco.y, alvo.y, dt, 6)
    const [x, y, raio] = [foco.x * w, foco.y * h, w * 0.45]

    cobrir(ctx, img, w, h)
    ctx.fillStyle = "rgba(5, 4, 6, 0.86)"
    ctx.fillRect(0, 0, w, h)

    // A foto acesa só dentro do círculo de luz, que apaga para as bordas.
    luz.ctx.globalCompositeOperation = "source-over"
    luz.ctx.clearRect(0, 0, w, h)
    cobrir(luz.ctx, img, w, h)
    luz.ctx.globalCompositeOperation = "destination-in"
    const mascara = luz.ctx.createRadialGradient(x, y, 0, x, y, raio)
    mascara.addColorStop(0, "rgba(0, 0, 0, 1)")
    mascara.addColorStop(0.5, "rgba(0, 0, 0, 0.7)")
    mascara.addColorStop(1, "rgba(0, 0, 0, 0)")
    luz.ctx.fillStyle = mascara
    luz.ctx.fillRect(0, 0, w, h)
    ctx.drawImage(luz.tela, 0, 0, w, h)

    // O tom vinho da luz, mais forte onde ela apaga.
    ctx.globalCompositeOperation = "soft-light"
    const tom = ctx.createRadialGradient(x, y, raio * 0.2, x, y, raio * 1.3)
    tom.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.15)`)
    tom.addColorStop(0.6, `rgba(${r}, ${g}, ${b}, 0.8)`)
    tom.addColorStop(1, "rgba(0, 0, 0, 0)")
    ctx.fillStyle = tom
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = "source-over"
  }
}

export function RetratoLanterna({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useTela(ref, montar)
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={alt}
      className="absolute inset-0 size-full cursor-none bg-card"
    />
  )
}
