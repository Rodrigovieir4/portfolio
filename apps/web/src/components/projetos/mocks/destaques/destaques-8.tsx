"use client"

import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { Numeros } from "../mock-cinema"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 8, "índice" (30/12, escolhido): a seção fica presa e ocupa a
 * tela inteira abaixo do cabeçalho enquanto a rolagem passa os destaques,
 * um por vez: rótulo em cima; embaixo, à esquerda, um número enorme em
 * Anton (com o total à direita) que gira como um odômetro e, à direita, a
 * frase da vez, que sobe e dá lugar à próxima. Sem faixa vazia em momento
 * nenhum (pedido, 31/12): no computador, o "Em números" entra no palco,
 * no pé da tela, e o número dos destaques fica menor (pedido, 31/12); no
 * celular, sem espaço para os dois, o número cresce com a tela e os
 * números vêm depois. Sem movimento, a frase e o número trocam sem animar.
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
      className="flex items-start gap-3 font-numeros text-palco leading-none lg:translate-y-[0.07em] lg:text-palco-lg"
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

/** As frases empilhadas no mesmo lugar: a da vez aparece, as outras não. */
function Frases({ ativo, itens }: { ativo: number; itens: string[] }) {
  return (
    <ol className="grid max-w-3xl lg:col-span-5">
      {itens.map((item, i) => (
        <li
          key={item}
          aria-current={i === ativo || undefined}
          className={cn(
            "col-start-1 row-start-1 self-end text-2xl leading-snug tracking-tight text-balance transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none md:text-3xl",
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
  const { ativo, palco, secao } = useDaVez(itens.length)
  const numeros = <Numeros projeto={projeto} rotulos={rotulos} />
  if (itens.length === 0) return numeros
  const comNumeros = projeto.metricas.length > 0
  const curso = CURSO[Math.min(itens.length, CURSO.length) - 1]
  return (
    <>
      <section ref={secao}>
        {/* A tela inteira abaixo do cabeçalho: nada vazio embaixo, nem
            preso nem soltando. */}
        <div
          ref={palco}
          className="sticky top-16 flex h-[calc(100svh-4rem)] flex-col gap-10 border-t border-border pt-10 pb-8"
        >
          <h2 className={ROTULO}>{rotulos.destaques}</h2>
          <div
            className={cn(
              "flex flex-1 flex-col justify-end gap-8 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12",
              comNumeros && "lg:flex-none",
            )}
          >
            <div className="lg:col-span-7">
              <Indice ativo={ativo} total={itens.length} />
            </div>
            <Frases ativo={ativo} itens={itens} />
          </div>
          {comNumeros ? (
            <div className="mt-auto hidden lg:block">{numeros}</div>
          ) : null}
        </div>
        <div aria-hidden className={curso} />
      </section>
      <div className="lg:hidden">{numeros}</div>
    </>
  )
}
