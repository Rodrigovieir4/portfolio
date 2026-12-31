"use client"

import { useLenis } from "@portfolio/ui"
import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"

/*
 * A trava dos destaques (pedido, 31/12: "quando chegasse na seção, que
 * travasse, rolasse todos os destaques" e seguisse). Sem `sticky`: preso,
 * o palco teria de encher a tela, e o widget pequeno deixava um vão. Aqui
 * a página para de verdade com a seção no meio da tela (o fim da história
 * em cima, os números embaixo), e a roda, o toque e as teclas passam as
 * frases; depois da última (ou antes da primeira, subindo) a rolagem
 * solta. Só trava com a mão do visitante: uma viagem até uma âncora passa
 * direto. Levar o foco para fora (Tab) também solta.
 */

/** O cabeçalho fixo cobre o topo da área de rolagem. */
const CABECALHO = 64

/** Roda ou arrasto acumulado (px) que passa uma frase. */
const PASSO = 50

/** Intervalo mínimo entre frases (ms): a inércia do trackpad não as queima. */
const PAUSA = 450

/**
 * Folga (px) em volta do meio: ao soltar, a rolagem treme meio pixel, e
 * sem folga isso contava como cruzar e travava de novo na hora.
 */
const FOLGA = 2

/** Rolagem sem roda, toque ou tecla há mais que isto (ms) não trava. */
const MAO = 1500

const TECLAS: Partial<Record<string, -1 | 1>> = {
  " ": 1,
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: 1,
  PageUp: -1,
}

interface Estado {
  acumulado: number
  ativo: number
  /**
   * De que lado do meio a seção estava da última vez que saiu da folga:
   * 1 abaixo, -1 acima, 0 logo depois de soltar.
   */
  lado: number
  mao: number
  passo: number
  toque: number
  travada: boolean
}

type Lenis = ReturnType<ReturnType<typeof useLenis>>

/** O que falta para a seção ficar no meio da área livre sob o cabeçalho. */
function distancia(area: HTMLElement, el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const livre = area.clientHeight - CABECALHO - r.height
  return r.top - CABECALHO - Math.max(livre / 2, 0)
}

/** Travar, soltar e andar uma frase, sobre o estado mutável da trava. */
function comandos(p: {
  area: HTMLElement
  el: HTMLElement
  estado: Estado
  lenis: () => Lenis
  mudar: (ativo: number) => void
  total: number
}) {
  const { area, el, estado, lenis, mudar, total } = p
  const fixar = () => {
    const y = area.scrollTop + distancia(area, el)
    const instancia = lenis()
    if (instancia) instancia.scrollTo(y, { force: true, immediate: true })
    else area.scrollTop = y
    estado.lado = 0
  }
  const soltar = () => {
    estado.travada = false
    lenis()?.start()
  }
  return {
    fixar,
    /** Passa uma frase; nas pontas, solta e devolve `false`. */
    andar(sentido: -1 | 1) {
      const agora = performance.now()
      if (agora - estado.passo < PAUSA) return true
      const proxima = estado.ativo + sentido
      if (proxima < 0 || proxima >= total) {
        soltar()
        return false
      }
      estado.passo = agora
      mudar(proxima)
      return true
    },
    soltar,
    travar(ativo: number) {
      estado.travada = true
      estado.acumulado = 0
      estado.passo = performance.now()
      lenis()?.stop()
      mudar(ativo)
      fixar()
    },
  }
}

type Comandos = ReturnType<typeof comandos>

interface PropsOuvir {
  area: HTMLElement
  cmd: Comandos
  el: HTMLElement
  estado: Estado
  total: number
}

/** A rolagem (que trava ao cruzar o meio) e a roda (que passa as frases). */
function rolagemERoda(p: PropsOuvir) {
  const { area, cmd, el, estado, total } = p
  const engolir = (e: Event) => {
    e.preventDefault()
    e.stopPropagation()
  }
  const rolar = () => {
    const d = distancia(area, el)
    if (estado.travada) {
      if (Math.abs(d) > 1) cmd.fixar()
      return
    }
    const lado = estado.lado
    if (Math.abs(d) > FOLGA) estado.lado = Math.sign(d)
    if (performance.now() - estado.mao > MAO) return
    if (lado > 0 && d <= 0) cmd.travar(0)
    else if (lado < 0 && d >= 0) cmd.travar(total - 1)
  }
  const roda = (e: WheelEvent) => {
    estado.mao = performance.now()
    if (!estado.travada || !e.deltaY) return
    if (Math.sign(e.deltaY) !== Math.sign(estado.acumulado))
      estado.acumulado = 0
    estado.acumulado += e.deltaY
    if (Math.abs(estado.acumulado) < PASSO) return engolir(e)
    estado.acumulado = 0
    if (cmd.andar(e.deltaY > 0 ? 1 : -1)) engolir(e)
  }
  return { roda, rolar }
}

/** Toque, teclas e foco: os outros jeitos de passar ou de sair. */
function toqueETeclas(p: PropsOuvir) {
  const { cmd, el, estado } = p
  const tocar = (e: TouchEvent) => {
    estado.mao = performance.now()
    estado.toque = e.touches[0]?.clientY ?? 0
  }
  const arrastar = (e: TouchEvent) => {
    estado.mao = performance.now()
    if (!estado.travada) return
    const y = e.touches[0]?.clientY ?? estado.toque
    const dy = estado.toque - y
    if (Math.abs(dy) < PASSO) return e.preventDefault()
    estado.toque = y
    if (cmd.andar(dy > 0 ? 1 : -1)) e.preventDefault()
  }
  const tecla = (e: KeyboardEvent) => {
    estado.mao = performance.now()
    const sentido = TECLAS[e.key]
    if (!estado.travada || !sentido) return
    if ((e.target as Element | null)?.closest("input, textarea")) return
    if (cmd.andar(sentido)) e.preventDefault()
  }
  const focar = (e: FocusEvent) => {
    if (estado.travada && !el.contains(e.target as Node)) cmd.soltar()
  }
  return { arrastar, focar, tecla, tocar }
}

/** Liga os ouvintes; devolve quem desliga tudo. */
function ouvir(p: PropsOuvir) {
  const { area } = p
  const { roda, rolar } = rolagemERoda(p)
  const { arrastar, focar, tecla, tocar } = toqueETeclas(p)
  const ligar: [EventTarget, string, EventListener, AddEventListenerOptions][] =
    [
      [area, "scroll", rolar as EventListener, { passive: true }],
      [area, "wheel", roda as EventListener, { capture: true, passive: false }],
      [area, "touchstart", tocar as EventListener, { passive: true }],
      [area, "touchmove", arrastar as EventListener, { passive: false }],
      [window, "keydown", tecla as EventListener, {}],
      [window, "focusin", focar as EventListener, {}],
    ]
  for (const [alvo, nome, fn, opcoes] of ligar)
    alvo.addEventListener(nome, fn, opcoes)
  return () => {
    for (const [alvo, nome, fn, opcoes] of ligar)
      alvo.removeEventListener(nome, fn, opcoes)
  }
}

/** A frase da vez e a seção que trava. */
export function useTrava(total: number) {
  const secao = useRef<HTMLElement>(null)
  const lenis = useLenis()
  const [ativo, setAtivo] = useState(0)
  const estado = useRef<Estado>({
    acumulado: 0,
    ativo: 0,
    lado: 0,
    mao: 0,
    passo: 0,
    toque: 0,
    travada: false,
  })
  useEffect(() => {
    const area = areaDeRolagem()
    const el = secao.current
    const atual = estado.current
    if (!area || !el || total < 2) return
    atual.lado = Math.sign(distancia(area, el))
    const mudar = (n: number) => {
      atual.ativo = n
      setAtivo(n)
    }
    const cmd = comandos({ area, el, estado: atual, lenis, mudar, total })
    const desligar = ouvir({ area, cmd, el, estado: atual, total })
    return () => {
      desligar()
      if (atual.travada) cmd.soltar()
    }
  }, [lenis, total])
  return { ativo, secao }
}
