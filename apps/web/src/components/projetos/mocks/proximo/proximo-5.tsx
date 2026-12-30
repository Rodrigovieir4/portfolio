"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { type RefObject, useEffect, useRef } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"

import { type PropsMock, linkProjeto, ROTULO } from "../partes"

gsap.registerPlugin(ScrollTrigger)

/*
 * Próximo 5, "nome que acende": o nome do próximo projeto ocupa a largura
 * toda, só no contorno. Rolando até o fim da página, uma luz vinho varre as
 * letras e deixa o creme atrás (GSAP ScrollTrigger com scrub). Cheio, o
 * rótulo e a seta aparecem. Nunca navega sozinho: quem leva é o clique.
 * Sem movimento (ou sem JavaScript), o nome já chega aceso.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/**
 * A fonte que faz a tinta do nome ocupar a largura toda. Mede no canvas
 * (actualBoundingBox) para descontar o respiro lateral das letras, que em
 * corpo gigante desalinha o nome do rótulo de cima.
 */
function useLarguraToda(texto: string) {
  const nome = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = nome.current
    const pai = el?.parentElement
    const pincel = document.createElement("canvas").getContext("2d")
    if (!el || !pai || !pincel) return
    const ajustar = () => {
      const estilo = getComputedStyle(el)
      const corpo = Number.parseFloat(estilo.fontSize)
      const espaco = Number.parseFloat(estilo.letterSpacing) || 0
      pincel.font = `${estilo.fontWeight} 100px ${estilo.fontFamily}`
      pincel.letterSpacing = `${(espaco / corpo) * 100}px`
      const medida = pincel.measureText(texto)
      const esquerda = medida.actualBoundingBoxLeft
      const tinta = esquerda + medida.actualBoundingBoxRight
      // 0,99: o arredondamento não pode empurrar a página de lado.
      const tamanho = (99 * pai.clientWidth) / tinta
      el.style.fontSize = `${tamanho}px`
      el.style.marginLeft = `${(esquerda * tamanho) / 100}px`
    }
    const observador = new ResizeObserver(ajustar)
    observador.observe(pai)
    void document.fonts.ready.then(ajustar)
    return () => observador.disconnect()
  }, [texto])
  return nome
}

/**
 * A luz de frente vinho e o creme atrás, até `frente` (em % da largura).
 * Passa de 100% para o vinho sair pela direita e ficar só o creme.
 */
const luz = (frente: number) =>
  `linear-gradient(90deg, var(--color-foreground) ${frente - 34}%, ` +
  `var(--color-vinho-claro) ${frente - 6}%, transparent ${frente}%)`

/** Liga a varredura à rolagem: do bloco entrando até 70% da tela. */
function useAcender({
  cheio,
  raiz,
}: {
  cheio: RefObject<HTMLSpanElement | null>
  raiz: RefObject<HTMLAnchorElement | null>
}) {
  useEffect(() => {
    const [link, el] = [raiz.current, cheio.current]
    if (!link || !el || matchMedia(PARADO).matches) return
    const estado = { p: 0 }
    const pintar = () => {
      // Cheio a 90% do caminho: o último trecho da rolagem já é aceso.
      const t = Math.min(estado.p / 0.9, 1)
      el.style.backgroundImage = luz(t * 134)
      link.toggleAttribute("data-aceso", t >= 1)
    }
    el.style.color = "transparent"
    pintar()
    const area = areaDeRolagem()
    const tween = gsap.to(estado, {
      ease: "none",
      onUpdate: pintar,
      p: 1,
      scrollTrigger: {
        end: "clamp(bottom 70%)",
        scroller: area ?? window,
        scrub: 0.6,
        start: "top bottom",
        trigger: link,
      },
    })
    // Imagens e vídeos acima mudam a altura da página depois de montar; o
    // gatilho guarda posições, então mede de novo quando o conteúdo cresce.
    const medir = new ResizeObserver(() => tween.scrollTrigger?.refresh())
    const conteudo = area?.firstElementChild
    if (conteudo) medir.observe(conteudo)
    return () => {
      medir.disconnect()
      tween.scrollTrigger?.kill()
      tween.kill()
      el.style.color = ""
      el.style.backgroundImage = ""
      link.setAttribute("data-aceso", "")
    }
  }, [cheio, raiz])
}

export function Proximo5({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const raiz = useRef<HTMLAnchorElement>(null)
  const cheio = useRef<HTMLSpanElement>(null)
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  const nome = useLarguraToda(alvo?.nome ?? "")
  useAcender({ cheio, raiz })
  if (!alvo) return null
  return (
    <Link
      ref={raiz}
      data-aceso=""
      href={linkProjeto(alvo.slug)}
      className="group flex flex-col gap-4 md:gap-6"
    >
      <span className="flex translate-y-2 items-baseline justify-between gap-6 opacity-0 transition-[opacity,translate] duration-700 ease-out-expo group-data-aceso:translate-y-0 group-data-aceso:opacity-100">
        <span
          className={`${ROTULO} transition-colors group-hover:text-foreground`}
        >
          <span aria-hidden className="text-vinho-claro">
            ❯
          </span>{" "}
          {proximo ? rotulos.proximo : rotulos.anterior}
        </span>
        <span
          aria-hidden
          className="text-2xl text-vinho-claro transition-transform duration-500 ease-out-expo group-hover:translate-x-2 md:text-4xl"
        >
          {proximo ? "→" : "←"}
        </span>
      </span>
      <span className="block">
        <span
          ref={nome}
          className="relative inline-block text-6xl leading-none font-semibold tracking-tighter whitespace-nowrap md:text-9xl"
        >
          <span className="texto-contorno">{alvo.nome}</span>
          <span
            ref={cheio}
            aria-hidden
            className="absolute inset-y-0 -right-[0.1em] left-0 bg-clip-text text-foreground"
          >
            {alvo.nome}
          </span>
        </span>
      </span>
    </Link>
  )
}
