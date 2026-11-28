"use client"

import { type RefObject, useEffect, useRef, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/**
 * Opções para o "Vamos", para o Rodrigo escolher (28/11: a primeira leva,
 * toda de luz passando por cima, ficou parecida demais). Cada uma tem uma
 * mecânica de cinema diferente; troca pelo endereço: `?titulo=` contraluz
 * (a padrão), sombra, foco, noir ou projetor. Escolhida uma, as outras saem
 * (daqui e do globals.css).
 */
const VAMOS = {
  contraluz: { base: "vamos-silhueta", fundo: "vamos-coroa", luz: "" },
  foco: { base: "vamos-foco", fundo: "", luz: "" },
  noir: { base: "text-foreground/15", fundo: "", luz: "vamos-noir" },
  projetor: { base: "vamos-projetor", fundo: "", luz: "" },
  sombra: { base: "text-foreground", fundo: "vamos-sombra", luz: "" },
} as const
type Versao = keyof typeof VAMOS

const semAviso = () => () => {}
function versaoDoEndereco(): Versao {
  const pedida = new URLSearchParams(location.search).get("titulo")
  return pedida && pedida in VAMOS ? (pedida as Versao) : "contraluz"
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
    const focar = (evento: PointerEvent) => {
      const caixa = alvo.firstElementChild?.getBoundingClientRect()
      if (!caixa) return
      const dx = Math.abs(evento.clientX - caixa.left - caixa.width / 2)
      const dy = Math.abs(evento.clientY - caixa.top - caixa.height / 2)
      const fora = Math.hypot(
        Math.max(0, dx - caixa.width / 2),
        Math.max(0, dy - caixa.height / 2),
      )
      alvo.style.setProperty("--foco", String(Math.min(1, fora / caixa.height)))
    }
    const mover = (evento: PointerEvent) => {
      alvo.setAttribute("data-mirando", "")
      focar(evento)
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
      alvo.style.removeProperty("--foco")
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

/** Uma camada da palavra que recebe a posição da luz (fundo ou luz). */
function Camada({ classe, texto }: { classe: string; texto: string }) {
  return (
    <span
      data-camada
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", classe)}
    >
      {texto}
    </span>
  )
}

/**
 * Uma palavra: atrás, a camada de fundo (sombra, coroa); a base; e, por
 * cima, a camada de luz. Fundo e luz são opcionais.
 */
function Palavra({
  base,
  fundo = "",
  luz,
  texto,
}: {
  base: string
  fundo?: string
  luz: string
  texto: string
}) {
  return (
    <span className="relative block">
      {fundo ? <Camada classe={fundo} texto={texto} /> : null}
      <span className={cn("relative", base)}>{texto}</span>
      {luz ? <Camada classe={luz} texto={texto} /> : null}
    </span>
  )
}

/**
 * "Vamos conversar." com luz de cinema (pedido do Rodrigo, 27/11):
 * "conversar." vazado, com uma luz acesa por dentro que vaza num brilho
 * vinho, e o "Vamos" reagindo à mesma luz do jeito da versão escolhida. As
 * luzes acendem piscando ao aparecer, varrem as palavras devagar e, com o
 * mouse sobre a seção, seguem o cursor.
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
    () => "contraluz" as const,
  )
  const [primeira = "", ...resto] = titulo.split(" ")
  const segunda = resto.join(" ")

  useLuz(ref)

  return (
    <h2 ref={ref} data-mov="subir" aria-label={titulo} className={className}>
      <Palavra texto={primeira} {...VAMOS[versao]} />
      {segunda ? (
        <Palavra
          texto={segunda}
          base="texto-contorno-claro"
          luz="luz-conversa"
        />
      ) : null}
    </h2>
  )
}
