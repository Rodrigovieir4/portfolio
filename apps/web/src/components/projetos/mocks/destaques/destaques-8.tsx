"use client"

import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import { useTrava } from "./use-trava"

/*
 * Destaques 8, "índice" (30/12, escolhido): um destaque por vez, rótulo em
 * cima; embaixo, à esquerda, o número em Anton (com o total à direita) que
 * gira como um odômetro e, à direita, a frase da vez, que sobe e dá lugar
 * à próxima. O número fica perto da altura da frase (31/12). A seção tem
 * a altura do conteúdo (sem `sticky`, que deixava um vão embaixo) e trava
 * a página no meio da tela até passar todas as frases (`use-trava.ts`).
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
      className="flex items-start gap-3 font-numeros text-8xl leading-none lg:translate-y-[0.07em] lg:text-9xl"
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
  const { ativo, secao } = useTrava(itens.length)
  if (itens.length === 0) return null
  return (
    <section
      ref={secao}
      className="flex flex-col gap-10 border-t border-border pt-10"
    >
      <h2 className={ROTULO}>{rotulos.destaques}</h2>
      <div className="flex flex-col gap-8 lg:grid lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <Indice ativo={ativo} total={itens.length} />
        </div>
        <Frases ativo={ativo} itens={itens} />
      </div>
    </section>
  )
}
