import type { PointerEvent, RefObject } from "react"

import gsap from "gsap"
import { useCallback, useEffect, useRef, useState } from "react"

import { type Medidas, celula, forma, passo, PROPORCAO } from "./faixa-curva"
import { useRevelar } from "./revelar"

/** Até quantos pixels um toque ainda é clique, não arraste. */
const CLIQUE = 6

/** Resto que nunca é negativo: a faixa dá a volta. */
export const modulo = (x: number, n: number) => ((x % n) + n) % n
/** Distância mais curta na volta, de -n/2 a n/2. */
export const naVolta = (x: number, n: number) => modulo(x + n / 2, n) - n / 2
export const semMovimento = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches

export interface Faixa extends Medidas {
  /** De 0 (carrossel) a 1 (grade), no meio quando está trocando. */
  grade: number
  /** Caso no centro, contínuo (2,5 = entre o terceiro e o quarto). */
  pos: number
}

/** A moldura (a tela recortada) de cada cartão. */
const molduras = new WeakMap<HTMLElement, HTMLElement | null>()
function molduraDo(cartao: HTMLElement) {
  if (!molduras.has(cartao))
    molduras.set(cartao, cartao.querySelector<HTMLElement>("[data-moldura]"))
  return molduras.get(cartao) ?? null
}

/** Graus que o cartão gira na beira da tela, com a lente toda. */
const GIRO_LENTE = 18
/** Quanto as cores se separam na beira da tela, em px, com a lente toda. */
const FRANJA = 5

/**
 * A lente da beira da tela, como na "Image Gallery": o cartão inteiro gira
 * em 3D preso no canto de baixo do lado de dentro, então o lado de fora vem
 * para a frente, cresce e sobe o topo; e o vermelho escapa para fora, como
 * na borda de um vidro curvo (do lado de dentro a lente é fraca: sem cor).
 */
function entortar(
  cartao: HTMLElement,
  { d, forca, largura }: Record<"d" | "forca" | "largura", number>,
) {
  const no = cartao
  const moldura = molduraDo(cartao)
  if (forca < 0.001) {
    no.style.filter = ""
    if (moldura) moldura.style.transform = ""
    return
  }
  const fora = d < 0 ? -1 : 1
  const franja = forca * FRANJA
  no.style.filter = `drop-shadow(${fora * franja}px 0 0 rgb(255 40 70 / 0.6))`
  if (!moldura) return
  moldura.style.transformOrigin = d < 0 ? "right bottom" : "left bottom"
  moldura.style.transform = `perspective(${largura * 2}px) rotateY(${-fora * forca * GIRO_LENTE}deg)`
}

/**
 * Dá a forma a um cartão (faixa-curva.ts): no carrossel, o lugar na faixa, a
 * moldura com a altura dele, que só encurta por baixo, e o cartão entortado
 * perto da borda; na grade, a célula dele, reta. Trocando, fica no meio do
 * caminho entre os dois.
 */
function moldar(
  cartao: HTMLElement,
  {
    d,
    faixa,
    indice,
    total,
  }: Record<"d" | "indice" | "total", number> & {
    faixa: Faixa
  },
) {
  const { alto, lente, x } = forma(d, faixa)
  const { grade: g } = faixa
  const no = cartao
  const moldura = molduraDo(cartao)
  let altura = alto
  if (g > 0) {
    const celulaDele = celula(indice, { ...faixa, total })
    const mix = (de: number, ate: number) => de + (ate - de) * g
    altura = mix(alto, faixa.largura * PROPORCAO)
    no.style.transform = `translate3d(${mix(x, celulaDele.x)}px, ${mix(0, celulaDele.topo)}px, 0) scale(${mix(1, celulaDele.escala)})`
  } else no.style.transform = `translate3d(${x}px, 0, 0)`
  if (moldura) moldura.style.height = `${altura}px`
  entortar(cartao, { d, forca: lente * (1 - g), largura: faixa.largura })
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
    // No carrossel, só pinta quem pode aparecer: até um cartão além da borda.
    const longe =
      !faixa.grade &&
      Math.abs(d) * faixa.largura > faixa.tela / 2 + faixa.largura * 2
    cartao.style.visibility = longe ? "hidden" : ""
    if (!longe) moldar(cartao, { d, faixa, indice, total })
  }
  return modulo(Math.round(faixa.pos), total)
}

const PARADO = { andou: 0, ativo: false, inicio: 0, pos: 0 }

/**
 * Arrastar como na "Image Gallery" (pedido do Rodrigo, 10/12): a faixa anda
 * 1,1 vez o que o mouse ou o dedo andou e vai atrás dele suave; ao soltar,
 * para onde está, sem embalo e sem encaixar num caso. Na grade não arrasta.
 */
function useArrastar({
  aplicar,
  faixaRef,
  onMexeu,
}: {
  aplicar: () => void
  faixaRef: RefObject<Faixa>
  onMexeu: () => void
}) {
  const arrasteRef = useRef(PARADO)

  const descer = (evento: PointerEvent) => {
    if (evento.pointerType === "mouse" && evento.button !== 0) return
    const faixa = faixaRef.current
    arrasteRef.current = {
      ...PARADO,
      ativo: !faixa.grade,
      inicio: evento.clientX,
      pos: faixa.pos,
    }
  }
  const mover = (evento: PointerEvent) => {
    const a = arrasteRef.current
    if (!a.ativo) return
    a.andou = Math.abs(evento.clientX - a.inicio)
    if (a.andou <= CLIQUE) return
    evento.currentTarget.setPointerCapture(evento.pointerId)
    onMexeu()
    const faixa = faixaRef.current
    gsap.killTweensOf(faixa, "pos")
    gsap.to(faixa, {
      duration: 0.6,
      ease: "power2.out",
      onUpdate: aplicar,
      pos: a.pos - ((evento.clientX - a.inicio) * 1.1) / passo(faixa),
    })
  }
  const subir = () => {
    arrasteRef.current.ativo = false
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
      if (faixaRef.current.grade) return
      const dx = evento.shiftKey ? evento.deltaY : evento.deltaX
      const dy = evento.shiftKey ? 0 : evento.deltaY
      if (Math.abs(dx) <= Math.abs(dy)) return
      evento.preventDefault()
      onMexeu()
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa, "pos")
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
 * Mede a largura do cartão ao montar e a cada resize (ela sai da largura e
 * da altura da tela, galeria-casos.tsx).
 */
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
      const cartao = cartoesRef.current[0]
      const palco = cartao?.parentElement
      faixa.largura = cartao?.offsetWidth ?? faixa.largura
      faixa.tela = palco?.offsetWidth ?? faixa.tela
      faixa.altura = palco?.offsetHeight ?? faixa.altura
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
      const faixa = faixaRef.current
      if (!delta || faixa.grade) return
      onMexeu()
      gsap.killTweensOf(faixa, "pos")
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

/** Medidas até o primeiro resize medir as de verdade (useMedir). */
const FAIXA_INICIAL: Faixa = {
  altura: 600,
  grade: 0,
  largura: 280,
  pos: 0,
  tela: 1280,
}

/**
 * A faixa da galeria de casos: a posição contínua, levada por GSAP, e
 * os cartões posicionados direto no DOM a cada quadro (sem render do React).
 * A faixa dá a volta: depois do último caso vem o primeiro.
 */
export function useFaixa({
  onMexeu,
  total,
}: {
  onMexeu: () => void
  total: number
}) {
  const palcoRef = useRef<HTMLDivElement>(null)
  const cartoesRef = useRef<(HTMLElement | null)[]>([])
  const faixaRef = useRef<Faixa>({ ...FAIXA_INICIAL })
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
      gsap.killTweensOf(faixa, "pos")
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
  useRevelar({ cartoesRef, faixaRef })

  const arrastar = useArrastar({ aplicar, faixaRef, onMexeu })
  useRoda({ aplicar, faixaRef, ir, onMexeu, palcoRef })
  useRolarPagina({ aplicar, faixaRef, ir, onMexeu, palcoRef })

  return {
    arrastar,
    ativo,
    cartoesRef,
    centrar,
    palcoRef,
    ...useGrade({ aplicar, faixaRef }),
  }
}

/**
 * O switch de carrossel e grade: `mostrarGrade` leva a faixa à grade, ou de
 * volta, em 0,8 s (de uma vez para quem pede menos movimento); `pular` põe
 * um caso no centro sem animar, para o detalhe aberto da grade.
 */
function useGrade({
  aplicar,
  faixaRef,
}: {
  aplicar: () => void
  faixaRef: RefObject<Faixa>
}) {
  const mostrarGrade = useCallback(
    (sim: boolean) => {
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa, "grade")
      if (semMovimento()) {
        faixa.grade = sim ? 1 : 0
        aplicar()
        return
      }
      gsap.to(faixa, {
        duration: 0.8,
        ease: "power3.inOut",
        grade: sim ? 1 : 0,
        onUpdate: aplicar,
      })
    },
    [aplicar, faixaRef],
  )
  const pular = useCallback(
    (indice: number) => {
      const faixa = faixaRef.current
      gsap.killTweensOf(faixa, "pos")
      faixa.pos = indice
      aplicar()
    },
    [aplicar, faixaRef],
  )
  return { mostrarGrade, pular }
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
    naTela,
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
