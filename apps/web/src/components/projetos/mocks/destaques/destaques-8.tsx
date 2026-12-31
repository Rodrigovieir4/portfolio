"use client"

import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 8, "índice" (30/12, escolhido): a seção fica presa e ocupa a
 * tela inteira abaixo do cabeçalho enquanto a rolagem passa os destaques.
 * O número enorme saiu (pedido, 31/12: "mais ou menos do tamanho do
 * texto"): agora é um índice, uma linha por destaque, dividindo a tela em
 * partes iguais (sem faixa vazia em momento nenhum), com o número em Anton
 * do tamanho da frase. A da vez acende (número em vinho, frase clara e o
 * laser correndo no fio de cima); as outras ficam apagadas. Sem movimento,
 * troca sem animar.
 */

/**
 * Rolagem que a seção ganha por frase depois da primeira: 70% de tela cada
 * (literais, pelo Tailwind).
 */
const CURSO = [
  "h-0",
  "h-[70svh]",
  "h-[140svh]",
  "h-[210svh]",
  "h-[280svh]",
  "h-[350svh]",
  "h-[420svh]",
  "h-[490svh]",
]

/** O cabeçalho fixo cobre o topo da área de rolagem (o `top-16`). */
const CABECALHO = 64

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/**
 * Quanto o palco já andou preso sob o cabeçalho (de 0 a 1) diz a frase da
 * vez, cada uma com um trecho igual. O site rola na área do ScrollArea.
 */
function useDaVez(total: number) {
  const secao = useRef<HTMLElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const area = areaDeRolagem()
    const el = secao.current
    const preso = palco.current
    if (!area || !el || !preso) return
    const medir = () => {
      const r = el.getBoundingClientRect()
      const curso = r.height - preso.offsetHeight
      const feito = curso > 0 ? (CABECALHO - r.top) / curso : 0
      const vez = Math.floor(Math.min(Math.max(feito, 0), 1) * total)
      setAtivo(Math.min(total - 1, vez))
    }
    medir()
    area.addEventListener("scroll", medir, { passive: true })
    addEventListener("resize", medir)
    return () => {
      area.removeEventListener("scroll", medir)
      removeEventListener("resize", medir)
    }
  }, [total])
  return { ativo, palco, secao }
}

/** Uma linha do índice: o fio com o laser, o número e a frase. */
function Linha(props: { ativa: boolean; indice: number; texto: string }) {
  const { ativa, indice, texto } = props
  const troca =
    "transition-colors duration-700 ease-out-expo motion-reduce:transition-none"
  return (
    <li
      aria-current={ativa || undefined}
      className="relative flex flex-1 items-center gap-5 border-t border-border lg:grid lg:grid-cols-12 lg:gap-12"
    >
      <span
        aria-hidden
        className={cn(
          "absolute -top-px left-0 h-px w-full origin-left bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo motion-reduce:transition-none",
          ativa ? "scale-x-100" : "scale-x-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "w-10 shrink-0 font-numeros text-3xl leading-none md:w-14 md:text-4xl lg:col-span-3 lg:w-auto lg:text-5xl",
          troca,
          ativa ? "text-vinho-claro" : "text-muted-foreground/30",
        )}
      >
        {doisDigitos(indice + 1)}
      </span>
      <span
        className={cn(
          "max-w-4xl text-xl leading-snug tracking-tight text-pretty md:text-2xl lg:col-span-9 lg:text-3xl",
          troca,
          ativa ? "text-foreground" : "text-muted-foreground/30",
        )}
      >
        {texto}
      </span>
    </li>
  )
}

export function Destaques8({ projeto, rotulos }: PropsMock) {
  const itens = projeto.destaques
  const { ativo, palco, secao } = useDaVez(itens.length)
  if (itens.length === 0) return null
  const curso = CURSO[Math.min(itens.length, CURSO.length) - 1]
  return (
    <section ref={secao}>
      {/* A tela inteira abaixo do cabeçalho, repartida entre as linhas:
          nada vazio, nem preso nem soltando. */}
      <div
        ref={palco}
        className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col gap-8 border-t border-border pt-10 pb-8"
      >
        <h2 className={ROTULO}>{rotulos.destaques}</h2>
        <ol className="flex flex-1 flex-col">
          {itens.map((texto, i) => (
            <Linha key={texto} ativa={i === ativo} indice={i} texto={texto} />
          ))}
        </ol>
      </div>
      <div aria-hidden className={curso} />
    </section>
  )
}
