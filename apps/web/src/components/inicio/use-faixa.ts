import type { PointerEvent, RefObject } from "react"

import gsap from "gsap"
import { useCallback, useEffect, useRef, useState } from "react"

import { maquinaLeve } from "./capacidade"
import { type ModoRolagem, ROLAGENS } from "./rolagem-mocks"

/** Quantos cartões de cada lado ficam à vista; os outros nem pintam. */
const VISIVEIS = 5
/** Até quantos pixels um toque ainda é clique, não arraste. */
const CLIQUE = 6

/** Resto que nunca é negativo: a faixa dá a volta. */
export const modulo = (x: number, n: number) => ((x % n) + n) % n
/** Distância mais curta na volta, de -n/2 a n/2. */
export const naVolta = (x: number, n: number) => modulo(x + n / 2, n) - n / 2
export const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

interface Faixa {
  /** Largura de um cartão, em px. */
  largura: number
  /** Caso no centro, contínuo (2,5 = entre o terceiro e o quarto). */
  pos: number
  /** Velocidade suavizada, de -1 a 1, para os efeitos de rolagem. */
  vel: number
}

/** Some aos poucos de `de` até `ate` posições do centro. */
const sumir = (a: number, [de, ate]: [number, number]) =>
  Math.min(1, Math.max(0, 1 - (a - de) / (ate - de)))

/**
 * Uma fileira reta (escolha do Rodrigo, 09/12, entre seis movimentos): o do
 * centro maior e nítido; os de fora menores, desfocados, mais escuros e
 * sumindo nas pontas. Em máquina fraca, só escurecem (o blur pesa).
 */
function pose({ d, largura, leve }: Faixa & { d: number; leve: boolean }) {
  const a = Math.abs(d)
  const perto = Math.min(a, 1)
  const x =
    Math.sign(d) *
    (perto * largura * 0.96 + Math.max(a - 1, 0) * largura * 0.86)
  const escuro = `brightness(${1 - 0.5 * perto})`
  return {
    filtro: leve ? escuro : `blur(${perto * 5}px) ${escuro}`,
    opacidade: sumir(a, [2.5, 4]),
    transform: `translate3d(${x}px, 0, 0) scale(${1 - 0.2 * perto})`,
  }
}

let leveCache: boolean | undefined

/** Põe cada cartão no lugar e devolve o índice do caso do centro. */
function posicionar({
  cartoes,
  faixa,
  modo,
}: {
  cartoes: (HTMLElement | null)[]
  faixa: Faixa
  modo: ModoRolagem
}) {
  const total = cartoes.length
  leveCache ??= maquinaLeve()
  const rolagem = ROLAGENS[modo]
  rolagem.quadro?.(faixa.vel)
  for (const [indice, cartao] of cartoes.entries()) {
    if (!cartao) continue
    const d = naVolta(indice - faixa.pos, total)
    const { filtro, opacidade, transform } = pose({
      ...faixa,
      d,
      leve: leveCache,
    })
    const longe = Math.abs(d) > VISIVEIS || opacidade === 0
    cartao.style.visibility = longe ? "hidden" : ""
    if (longe) continue
    const extra = rolagem.cartao(d, faixa.vel)
    cartao.style.transform = [extra.antes, transform, extra.depois]
      .filter(Boolean)
      .join(" ")
    cartao.style.opacity = String(opacidade)
    cartao.style.filter = [extra.filtro, filtro].filter(Boolean).join(" ")
  }
  return modulo(Math.round(faixa.pos), total)
}

const PARADO = { andou: 0, ativo: false, inicio: 0, pos: 0, t: 0, v: 0, x: 0 }

/** Arrastar com o mouse ou o dedo, com inércia ao soltar. */
function useArrastar({
  aplicar,
  faixaRef,
  ir,
  onMexeu,
}: {
  aplicar: () => void
  faixaRef: RefObject<Faixa>
  ir: (alvo: number, duracao?: number) => void
  onMexeu: () => void
}) {
  const arrasteRef = useRef(PARADO)

  const descer = (evento: PointerEvent) => {
    if (evento.pointerType === "mouse" && evento.button !== 0) return
    gsap.killTweensOf(faixaRef.current)
    const { clientX: x } = evento
    const agora = performance.now()
    arrasteRef.current = {
      ...PARADO,
      ativo: true,
      inicio: x,
      pos: faixaRef.current.pos,
      t: agora,
      x,
    }
  }
  const mover = (evento: PointerEvent) => {
    const a = arrasteRef.current
    if (!a.ativo) return
    const agora = performance.now()
    a.v = (evento.clientX - a.x) / Math.max(agora - a.t, 1)
    a.x = evento.clientX
    a.t = agora
    a.andou = Math.abs(evento.clientX - a.inicio)
    if (a.andou <= CLIQUE) return
    evento.currentTarget.setPointerCapture(evento.pointerId)
    onMexeu()
    const faixa = faixaRef.current
    faixa.pos = a.pos - (evento.clientX - a.inicio) / faixa.largura
    aplicar()
  }
  const subir = () => {
    const a = arrasteRef.current
    if (!a.ativo) return
    a.ativo = false
    // A velocidade do fim do arraste leva a faixa mais longe.
    const { largura, pos } = faixaRef.current
    if (a.andou > CLIQUE) ir(pos - (a.v * 260) / largura)
  }

  return {
    clicou: () => arrasteRef.current.andou <= CLIQUE,
    handlers: {
      onPointerCancel: subir,
      onPointerDown: descer,
      onPointerMove: mover,
      onPointerUp: subir,
    },
  }
}

/** A roda na horizontal (trackpad, ou Shift com a roda) anda pela faixa. */
function useRoda({
  aplicar,
  faixaRef,
  ir,
  onMexeu,
  palcoRef,
}: {
  aplicar: () => void
  faixaRef: RefObject<Faixa>
  ir: (alvo: number, duracao?: number) => void
  onMexeu: () => void
  palcoRef: RefObject<HTMLDivElement | null>
}) {
  useEffect(() => {
    const no = palcoRef.current
    if (!no) return
    let pausa = 0
    const rodar = (evento: WheelEvent) => {
      const dx = evento.shiftKey ? evento.deltaY : evento.deltaX
      const dy = evento.shiftKey ? 0 : evento.deltaY
      if (Math.abs(dx) <= Math.abs(dy)) return
      evento.preventDefault()
      onMexeu()
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa)
      faixa.pos += dx / faixa.largura
      aplicar()
      clearTimeout(pausa)
      pausa = window.setTimeout(() => ir(faixa.pos, 0.5), 140)
    }
    no.addEventListener("wheel", rodar, { passive: false })
    return () => no.removeEventListener("wheel", rodar)
  }, [aplicar, faixaRef, ir, onMexeu, palcoRef])
}

/** Mede a largura do cartão ao montar e a cada resize. */
function useMedir({
  aplicar,
  cartoesRef,
  faixaRef,
}: {
  aplicar: () => void
  cartoesRef: RefObject<(HTMLElement | null)[]>
  faixaRef: RefObject<Faixa>
}) {
  useEffect(() => {
    const faixa = faixaRef.current
    const medir = () => {
      faixa.largura = cartoesRef.current[0]?.offsetWidth ?? faixa.largura
      aplicar()
    }
    medir()
    addEventListener("resize", medir)
    return () => {
      removeEventListener("resize", medir)
      gsap.killTweensOf(faixa)
    }
  }, [aplicar, cartoesRef, faixaRef])
}

/**
 * Mede a velocidade da faixa a cada quadro, suavizada, para os efeitos de
 * rolagem; quando ela para, a velocidade desce até zero e os cartões voltam.
 */
function useVelocidade({
  aplicar,
  faixaRef,
  ligado,
}: {
  aplicar: () => void
  faixaRef: RefObject<Faixa>
  ligado: boolean
}) {
  useEffect(() => {
    if (!ligado || semMovimento() || maquinaLeve()) return
    const faixa = faixaRef.current
    let antes = faixa.pos
    const tique = (_tempo: number, passo: number) => {
      // Em posições por segundo; 4 por segundo já é o efeito inteiro.
      const v = ((faixa.pos - antes) / Math.max(passo, 1)) * 1000
      antes = faixa.pos
      const alvo = Math.max(-1, Math.min(1, v / 4))
      const nova = faixa.vel + (alvo - faixa.vel) * 0.18
      if (Math.abs(nova) < 0.002 && faixa.vel === 0) return
      faixa.vel = Math.abs(nova) < 0.002 ? 0 : nova
      aplicar()
    }
    gsap.ticker.add(tique)
    return () => {
      gsap.ticker.remove(tique)
      faixa.vel = 0
    }
  }, [aplicar, faixaRef, ligado])
}

/**
 * A faixa da galeria de casos: a posição contínua, levada por GSAP, e
 * os cartões posicionados direto no DOM a cada quadro (sem render do React).
 * A faixa dá a volta: depois do último caso vem o primeiro.
 */
export function useFaixa({
  modo,
  onMexeu,
  total,
}: {
  modo: ModoRolagem
  onMexeu: () => void
  total: number
}) {
  const palcoRef = useRef<HTMLDivElement>(null)
  const cartoesRef = useRef<(HTMLElement | null)[]>([])
  const faixaRef = useRef<Faixa>({ largura: 280, pos: 0, vel: 0 })
  const [ativo, setAtivo] = useState(0)

  const aplicar = useCallback(() => {
    setAtivo(
      posicionar({
        cartoes: cartoesRef.current.slice(0, total),
        faixa: faixaRef.current,
        modo,
      }),
    )
  }, [modo, total])

  const ir = useCallback(
    (alvo: number, duracao = 0.9) => {
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa)
      if (semMovimento()) {
        faixa.pos = Math.round(alvo)
        aplicar()
        return
      }
      const pos = Math.round(alvo)
      gsap.to(faixa, {
        duration: duracao,
        ease: "power3.out",
        onUpdate: aplicar,
        pos,
      })
    },
    [aplicar],
  )

  /** Leva o caso `indice` ao centro pelo lado mais curto da volta. */
  const centrar = useCallback(
    (indice: number) => {
      const { pos } = faixaRef.current
      ir(pos + naVolta(indice - pos, total))
    },
    [ir, total],
  )

  useMedir({ aplicar, cartoesRef, faixaRef })
  useVelocidade({ aplicar, faixaRef, ligado: modo !== "nenhum" })

  const arrastar = useArrastar({ aplicar, faixaRef, ir, onMexeu })
  useRoda({ aplicar, faixaRef, ir, onMexeu, palcoRef })

  return { arrastar, ativo, cartoesRef, centrar, palcoRef }
}

/**
 * Passa sozinho a cada 3,5 s com a faixa na tela (pedido do Rodrigo,
 * 27/11); pausa com o mouse ou o foco em cima e para de vez quando a pessoa
 * mexe. Quem pede menos movimento não tem passagem.
 */
export function usePassagem() {
  const alvoRef = useRef<HTMLDivElement>(null)
  const [naTela, setNaTela] = useState(false)
  const [parado, setParado] = useState(false)
  const [mexeu, setMexeu] = useState(false)

  useEffect(() => {
    const no = alvoRef.current
    if (!no) return
    const olho = new IntersectionObserver(
      ([entrada]) => setNaTela(entrada?.isIntersecting ?? false),
      { threshold: 0.5 },
    )
    olho.observe(no)
    return () => olho.disconnect()
  }, [])

  const passar = !naTela || parado || mexeu ? null : 3500

  return {
    alvoRef,
    mexer: useCallback(() => setMexeu(true), []),
    passar,
    pausa: {
      onBlur: () => setParado(false),
      onFocus: () => setParado(true),
      onPointerEnter: () => setParado(true),
      onPointerLeave: () => setParado(false),
    },
  }
}

/** Avança a faixa a cada `intervalo` ms; `null` não avança. */
export function useAvancar({
  avancar,
  intervalo,
}: {
  avancar: () => void
  intervalo: null | number
}) {
  useEffect(() => {
    if (intervalo === null || semMovimento()) return
    const passo = window.setTimeout(avancar, intervalo)
    return () => window.clearTimeout(passo)
  }, [avancar, intervalo])
}
