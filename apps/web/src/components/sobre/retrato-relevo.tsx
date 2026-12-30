"use client"
/* eslint-disable
  max-lines-per-function
  -- mock de 29/12: sai quando ele escolher; o escolhido volta ao padrão */

import Image from "next/image"
import { useEffect, useRef } from "react"

import { movimentoReduzido, seguir } from "./retrato-tela"

/*
 * Mock 1: o retrato vira um cartão em relevo. Ele inclina na direção do
 * mouse, a figura recortada flutua um pouco à frente do fundo e uma luz
 * vinho segue o cursor POR TRÁS dele (nada por cima da foto, a regra de
 * 25/11). O laser dá a volta na borda, como no botão Jogar. Sem mouse, a
 * luz passeia devagar e o cartão volta ao prumo.
 */

export function RetratoRelevo({ alt }: { alt: string }) {
  const raiz = useRef<HTMLDivElement>(null)
  const cartao = useRef<HTMLDivElement>(null)
  const figura = useRef<HTMLDivElement>(null)
  const luz = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const [r, c, f, l] = [
      raiz.current,
      cartao.current,
      figura.current,
      luz.current,
    ]
    if (!r || !c || !f || !l) return
    const alvo = { x: 0.5, y: 0.3 }
    const atual = { x: 0.5, y: 0.3 }
    let ultimo = -Infinity
    let antes = performance.now()
    let pedido = 0

    function pintar(inclina: number) {
      if (!c || !f || !l) return
      const rx = (0.5 - atual.y) * 22 * inclina
      const ry = (atual.x - 0.5) * 26 * inclina
      c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(0.95)`
      f.style.transform = `translate3d(${ry * 0.9}px, ${-rx * 0.9}px, 0) scale(1.06)`
      l.style.background = `radial-gradient(circle at ${atual.x * 100}% ${atual.y * 100}%, var(--color-vinho) 0%, transparent 58%)`
    }

    function mexer(evento: PointerEvent) {
      if (!r) return
      const caixa = r.getBoundingClientRect()
      alvo.x = (evento.clientX - caixa.left) / caixa.width
      alvo.y = (evento.clientY - caixa.top) / caixa.height
      ultimo = performance.now()
    }

    function laco(agora: number) {
      pedido = requestAnimationFrame(laco)
      const dt = Math.min(0.05, (agora - antes) / 1000)
      antes = agora
      const ativo = agora - ultimo < 2000
      const t = agora / 1000
      const destino = ativo
        ? alvo
        : {
            x: 0.5 + 0.25 * Math.sin(t * 0.5),
            y: 0.35 + 0.15 * Math.sin(t * 0.8),
          }
      atual.x = seguir(atual.x, destino.x, dt, 6)
      atual.y = seguir(atual.y, destino.y, dt, 6)
      pintar(ativo ? 1 : 0.25)
    }

    if (movimentoReduzido()) {
      pintar(0)
      return
    }
    r.addEventListener("pointermove", mexer)
    pedido = requestAnimationFrame(laco)
    return () => {
      cancelAnimationFrame(pedido)
      r.removeEventListener("pointermove", mexer)
    }
  }, [])

  return (
    <div ref={raiz} className="absolute inset-0 perspective-distant">
      <div
        ref={cartao}
        className="absolute inset-0 overflow-hidden rounded-xl bg-card will-change-transform transform-3d"
      >
        <div ref={luz} aria-hidden className="absolute inset-0" />
        <div ref={figura} className="absolute inset-0 will-change-transform">
          <Image
            src="/images/retrato-nitido.webp"
            alt={alt}
            fill
            sizes="(min-width: 1024px) 360px, 90vw"
            className="object-cover object-top"
          />
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 borda-laser rounded-xl"
        />
      </div>
    </div>
  )
}
