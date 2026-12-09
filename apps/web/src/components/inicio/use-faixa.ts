import type { PointerEvent, RefObject } from "react"

import gsap from "gsap"
import { useCallback, useEffect, useRef, useState } from "react"

import type { Efeito, Variante } from "./galeria-variantes"

import { type Medidas, forma } from "./faixa-curva"
import { useRevelar } from "./revelar-pixels"

/** Até quantos pixels um toque ainda é clique, não arraste. */
const CLIQUE = 6

/** Resto que nunca é negativo: a faixa dá a volta. */
export const modulo = (x: number, n: number) => ((x % n) + n) % n
/** Distância mais curta na volta, de -n/2 a n/2. */
export const naVolta = (x: number, n: number) => modulo(x + n / 2, n) - n / 2
export const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

export interface Faixa extends Medidas {
  /** O efeito da variante em teste, se houver (galeria-variantes.ts). */
  efeito?: Efeito
  /** Caso no centro, contínuo (2,5 = entre o terceiro e o quarto). */
  pos: number
}

/** A moldura (a tela recortada) e o rótulo de cada cartão. */
const pecas = new WeakMap<
  HTMLElement,
  Record<"moldura" | "reflexo" | "rotulo", HTMLElement | null>
>()
function pecasDo(cartao: HTMLElement) {
  let achadas = pecas.get(cartao)
  if (!achadas) {
    achadas = {
      moldura: cartao.querySelector<HTMLElement>("[data-moldura]"),
      reflexo: cartao.querySelector<HTMLElement>("[data-reflexo]"),
      rotulo: cartao.querySelector<HTMLElement>("[data-rotulo]"),
    }
    pecas.set(cartao, achadas)
  }
  return achadas
}

/** O reflexo cola no pé visível da moldura e espelha a tela inteira dela. */
function refletir(
  reflexo: HTMLElement,
  { alto, topo }: { alto: number; topo: number },
) {
  const no = reflexo
  no.style.transform = `translateY(${-topo}px)`
  const tela = no.firstElementChild
  if (tela instanceof HTMLElement) tela.style.height = `${alto + topo}px`
}

/**
 * Dá a forma a um cartão (faixa-curva.ts): a moldura com a altura dele e, se
 * a borda de cima sobe, recortada em diagonal; o rótulo acompanha a borda.
 */
function moldar(
  cartao: HTMLElement,
  { d, faixa }: { d: number; faixa: Faixa },
) {
  const { alto, sobeD, sobeE, x } = forma(d, faixa)
  const { moldura, reflexo, rotulo } = pecasDo(cartao)
  const topo = Math.max(sobeD, sobeE)
  const extra = faixa.efeito?.({ d, x }, faixa)
  const no = cartao
  no.style.transform = extra?.transform ?? `translate3d(${x}px, 0, 0)`
  if (reflexo) refletir(reflexo, { alto, topo })
  if (moldura) {
    moldura.style.filter = extra?.filtro ?? ""
    moldura.style.height = `${alto + topo}px`
    moldura.style.transform = `translateY(${-topo}px)`
    moldura.style.clipPath =
      topo > 0.5
        ? `polygon(0 ${topo - sobeE}px, 100% ${topo - sobeD}px, 100% 100%, 0 100%)`
        : ""
  }
  if (rotulo) {
    const giro = Math.atan2(sobeE - sobeD, faixa.largura)
    rotulo.style.transform = `translateY(${-sobeE}px) rotate(${giro}rad)`
  }
}

/** Põe cada cartão no lugar e devolve o índice do caso do centro. */
function posicionar({
  cartoes,
  faixa,
}: {
  cartoes: (HTMLElement | null)[]
  faixa: Faixa
}) {
  const total = cartoes.length
  for (const [indice, cartao] of cartoes.entries()) {
    if (!cartao) continue
    const d = naVolta(indice - faixa.pos, total)
    // Só pinta quem pode aparecer: até um cartão além da borda da tela.
    const longe =
      Math.abs(d) * faixa.largura > faixa.tela / 2 + faixa.largura * 2
    cartao.style.visibility = longe ? "hidden" : ""
    if (!longe) moldar(cartao, { d, faixa })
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

/**
 * Mede a largura do cartão ao montar, a cada resize e quando a variante
 * muda (ela troca a largura e a forma).
 */
function useMedir({
  aplicar,
  cartoesRef,
  faixaRef,
  variante,
}: {
  aplicar: () => void
  cartoesRef: RefObject<(HTMLElement | null)[]>
  faixaRef: RefObject<Faixa>
  variante: Variante
}) {
  useEffect(() => {
    const faixa = faixaRef.current
    faixa.curva = variante.curva
    faixa.efeito = variante.efeito
    const medir = () => {
      const cartao = cartoesRef.current[0]
      faixa.largura = cartao?.offsetWidth ?? faixa.largura
      faixa.tela = cartao?.parentElement?.offsetWidth ?? faixa.tela
      aplicar()
    }
    medir()
    addEventListener("resize", medir)
    return () => {
      removeEventListener("resize", medir)
      gsap.killTweensOf(faixa)
    }
  }, [aplicar, cartoesRef, faixaRef, variante])
}

/** Quantos casos passam durante a trava da seção (movimento.tsx). */
const NA_TRAVA = 4

/**
 * No computador, a seção fica presa um tempo na rolagem (movimento.tsx avisa
 * o progresso com o evento "rolar-casos"): rolar a página anda pela faixa,
 * como a roda na "Image Gallery". Parou de rolar, ela assenta num caso.
 */
function useRolarPagina({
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
    const secao = palcoRef.current?.closest('[data-mov="arco"]')
    if (!secao) return
    let antes: null | number = null
    let pausa = 0
    const rolar = (evento: Event) => {
      const progresso = (evento as CustomEvent<number>).detail
      const delta = antes === null ? 0 : (progresso - antes) * NA_TRAVA
      antes = progresso
      if (!delta) return
      onMexeu()
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa)
      faixa.pos += delta
      aplicar()
      clearTimeout(pausa)
      pausa = window.setTimeout(() => ir(faixa.pos, 0.5), 160)
    }
    secao.addEventListener("rolar-casos", rolar)
    return () => {
      secao.removeEventListener("rolar-casos", rolar)
      clearTimeout(pausa)
    }
  }, [aplicar, faixaRef, ir, onMexeu, palcoRef])
}

/**
 * A faixa da galeria de casos: a posição contínua, levada por GSAP, e
 * os cartões posicionados direto no DOM a cada quadro (sem render do React).
 * A faixa dá a volta: depois do último caso vem o primeiro.
 */
export function useFaixa({
  onMexeu,
  total,
  variante,
}: {
  onMexeu: () => void
  total: number
  variante: Variante
}) {
  const palcoRef = useRef<HTMLDivElement>(null)
  const cartoesRef = useRef<(HTMLElement | null)[]>([])
  const faixaRef = useRef<Faixa>({ largura: 280, pos: 0, tela: 1280 })
  const [ativo, setAtivo] = useState(0)

  const aplicar = useCallback(() => {
    setAtivo(
      posicionar({
        cartoes: cartoesRef.current.slice(0, total),
        faixa: faixaRef.current,
      }),
    )
  }, [total])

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

  useMedir({ aplicar, cartoesRef, faixaRef, variante })
  useRevelar({ cartoesRef, faixaRef })

  const arrastar = useArrastar({ aplicar, faixaRef, ir, onMexeu })
  useRoda({ aplicar, faixaRef, ir, onMexeu, palcoRef })
  useRolarPagina({ aplicar, faixaRef, ir, onMexeu, palcoRef })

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
