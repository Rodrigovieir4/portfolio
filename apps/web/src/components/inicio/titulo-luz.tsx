"use client"

import { type RefObject, useEffect, useRef, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/**
 * Opções para o "Vamos", para o Rodrigo escolher. Terceira leva (28/11): as
 * duas primeiras, sempre animadas, pareciam todas iguais. Agora a palavra
 * fica parada e limpa, e cada versão só reage ao hover, de um jeito próprio.
 * Troca pelo endereço: `?titulo=` laser (a padrão), rastro, onda, creditos
 * ou ribalta. Escolhida uma, as outras saem (daqui e do globals.css).
 */
const VAMOS = {
  creditos: { classe: "vamos-creditos", letras: false },
  laser: { classe: "vamos-laser", letras: false },
  onda: { classe: "vamos-onda", letras: true },
  rastro: { classe: "vamos-rastro", letras: true },
  ribalta: { classe: "vamos-ribalta", letras: false },
} as const
type Versao = keyof typeof VAMOS

const semAviso = () => () => {}
function versaoDoEndereco(): Versao {
  const pedida = new URLSearchParams(location.search).get("titulo")
  return pedida && pedida in VAMOS ? (pedida as Versao) : "laser"
}

/**
 * Acende as luzes quando o título aparece e, com mouse, faz todas seguirem o
 * cursor: cada camada recebe a posição dele relativa à própria caixa.
 */
function useLuz(titulo: RefObject<HTMLHeadingElement | null>) {
  useEffect(() => {
    const alvo = titulo.current
    if (!alvo) return
    const olho = new IntersectionObserver(
      ([entrada]) => {
        if (entrada?.isIntersecting) alvo.setAttribute("data-aceso", "")
      },
      { threshold: 0.4 },
    )
    olho.observe(alvo)
    if (!matchMedia("(pointer: fine)").matches) return () => olho.disconnect()
    const camadas = () => [
      ...alvo.querySelectorAll<HTMLElement>("[data-camada]"),
    ]
    const area = alvo.closest("section") ?? alvo
    const mover = (evento: PointerEvent) => {
      alvo.setAttribute("data-mirando", "")
      for (const camada of camadas()) {
        const caixa = camada.getBoundingClientRect()
        const x = ((evento.clientX - caixa.left) / caixa.width) * 100
        const y = ((evento.clientY - caixa.top) / caixa.height) * 100
        camada.style.setProperty("--conversa-x", `${x}%`)
        camada.style.setProperty("--conversa-y", `${y}%`)
      }
    }
    const sair = () => {
      alvo.removeAttribute("data-mirando")
      for (const camada of camadas()) {
        camada.style.removeProperty("--conversa-x")
        camada.style.removeProperty("--conversa-y")
      }
    }
    area.addEventListener("pointermove", mover)
    area.addEventListener("pointerleave", sair)
    return () => {
      olho.disconnect()
      area.removeEventListener("pointermove", mover)
      area.removeEventListener("pointerleave", sair)
    }
  }, [titulo])
}

/**
 * O "Vamos": parado e limpo; o efeito da versão só aparece com o mouse em
 * cima. Recebe a posição do cursor como as luzes (data-camada), para o laser.
 */
function Vamos({ texto, versao }: { texto: string; versao: Versao }) {
  const { classe, letras } = VAMOS[versao]
  return (
    <span className="block">
      <span data-camada className={cn("relative inline-block", classe)}>
        {letras
          ? [...texto].map((letra, i) => <span key={i}>{letra}</span>)
          : texto}
      </span>
    </span>
  )
}

/** O "conversar.": vazado, com a luz por dentro numa cópia por cima. */
function Conversar({ texto }: { texto: string }) {
  return (
    <span className="relative block">
      <span className="texto-contorno-claro">{texto}</span>
      <span
        data-camada
        aria-hidden
        className="pointer-events-none absolute inset-0 luz-conversa"
      >
        {texto}
      </span>
    </span>
  )
}

/**
 * "Vamos conversar." com luz de cinema (pedido do Rodrigo, 27/11):
 * "conversar." vazado, com uma luz acesa por dentro que vaza num brilho
 * vinho e, com o mouse sobre a seção, segue o cursor. O "Vamos" fica limpo e
 * só reage ao hover, do jeito da versão escolhida.
 */
export function TituloLuz({
  className,
  titulo,
}: {
  className?: string
  titulo: string
}) {
  const ref = useRef<HTMLHeadingElement>(null)
  const versao = useSyncExternalStore(
    semAviso,
    versaoDoEndereco,
    () => "laser" as const,
  )
  const [primeira = "", ...resto] = titulo.split(" ")
  const segunda = resto.join(" ")

  useLuz(ref)

  return (
    <h2 ref={ref} data-mov="subir" aria-label={titulo} className={className}>
      <Vamos texto={primeira} versao={versao} />
      {segunda ? <Conversar texto={segunda} /> : null}
    </h2>
  )
}
