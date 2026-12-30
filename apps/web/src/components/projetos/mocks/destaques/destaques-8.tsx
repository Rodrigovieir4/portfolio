"use client"

import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 8, "índice" (30/12): a tela fica presa na seção enquanto a
 * rolagem passa os destaques, um por vez. À esquerda, parado, um número
 * enorme em Anton (com o total à direita) que gira como um odômetro; à
 * direita, na altura dele, a frase da vez, que sobe e dá lugar à próxima.
 * Sem movimento, a frase e o número trocam sem animar.
 */

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Quanto a fita sobe para mostrar cada algarismo (literais, pelo Tailwind). */
const SUBIR = [
  "translate-y-0",
  "-translate-y-[1em]",
  "-translate-y-[2em]",
  "-translate-y-[3em]",
  "-translate-y-[4em]",
  "-translate-y-[5em]",
  "-translate-y-[6em]",
  "-translate-y-[7em]",
  "-translate-y-[8em]",
  "-translate-y-[9em]",
]

/**
 * Altura da seção pelo número de destaques: uma tela e mais 70% de tela de
 * rolagem para cada frase depois da primeira (literais, pelo Tailwind).
 */
const ALTURA = [
  "h-svh",
  "h-[170svh]",
  "h-[240svh]",
  "h-[310svh]",
  "h-[380svh]",
  "h-[450svh]",
  "h-[520svh]",
  "h-[590svh]",
]

/** Um algarismo do odômetro: a fita de 0 a 9 corre até o valor. */
function Algarismo({ valor }: { valor: number }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <span
        className={cn(
          "flex flex-col transition-transform duration-700 ease-out-expo motion-reduce:transition-none",
          SUBIR[valor],
        )}
      >
        {SUBIR.map((_, d) => (
          <span key={d} className="h-[1em]">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

function Indice({ ativo, total }: { ativo: number; total: number }) {
  const [dezena = 0, unidade = 0] = [...doisDigitos(ativo + 1)].map(Number)
  return (
    <p
      aria-hidden
      className="flex items-start gap-3 font-numeros text-8xl leading-none lg:text-fluid-mega"
    >
      <span className="flex">
        <span className="text-muted-foreground/40">
          <Algarismo valor={dezena} />
        </span>
        <Algarismo valor={unidade} />
      </span>
      {/* A linha de base do Anton fica a 0,92 da altura: o total encosta
          nela, à direita do algarismo. */}
      <span className="flex h-[0.92em] items-end">
        <span className="font-mono text-sm leading-none text-muted-foreground tabular-nums">
          /{doisDigitos(total)}
        </span>
      </span>
    </p>
  )
}

/**
 * Quanto da seção já rolou (de 0 a 1) diz a frase da vez: cada uma ganha
 * um trecho igual. O site rola na área do ScrollArea.
 */
function useDaVez(total: number) {
  const secao = useRef<HTMLElement>(null)
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const area = areaDeRolagem()
    const el = secao.current
    if (!area || !el) return
    const medir = () => {
      const r = el.getBoundingClientRect()
      const curso = r.height - innerHeight
      const feito = curso > 0 ? Math.min(Math.max(-r.top / curso, 0), 1) : 0
      setAtivo(Math.min(total - 1, Math.floor(feito * total)))
    }
    medir()
    area.addEventListener("scroll", medir, { passive: true })
    addEventListener("resize", medir)
    return () => {
      area.removeEventListener("scroll", medir)
      removeEventListener("resize", medir)
    }
  }, [total])
  return { ativo, secao }
}

/** As frases empilhadas no mesmo lugar: a da vez aparece, as outras não. */
function Frases({ ativo, itens }: { ativo: number; itens: string[] }) {
  return (
    <ol className="grid max-w-3xl lg:col-span-8">
      {itens.map((item, i) => (
        <li
          key={item}
          aria-current={i === ativo || undefined}
          className={cn(
            "col-start-1 row-start-1 self-center text-2xl leading-snug tracking-tight text-balance transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none md:text-4xl",
            i === ativo
              ? "opacity-100"
              : "pointer-events-none opacity-0 blur-sm",
            i < ativo && "-translate-y-10",
            i > ativo && "translate-y-10",
          )}
        >
          {item}
        </li>
      ))}
    </ol>
  )
}

export function Destaques8({ projeto, rotulos }: PropsMock) {
  const itens = projeto.destaques
  const { ativo, secao } = useDaVez(itens.length)
  if (itens.length === 0) return null
  const altura = ALTURA[Math.min(itens.length, ALTURA.length) - 1]
  return (
    <section ref={secao} className={cn("relative", altura)}>
      {/* Presa sob o cabeçalho (64px) enquanto a seção passa. */}
      <div className="sticky top-0 flex h-svh flex-col justify-center pt-16">
        <div className="flex flex-col gap-10 border-t border-border pt-10">
          <h2 className={ROTULO}>{rotulos.destaques}</h2>
          <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-4">
              <Indice ativo={ativo} total={itens.length} />
            </div>
            <Frases ativo={ativo} itens={itens} />
          </div>
        </div>
      </div>
    </section>
  )
}
