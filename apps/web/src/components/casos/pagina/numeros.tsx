"use client"

import { useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import CountUp from "@/components/reactbits/count-up"
import { cn } from "@/lib/utils"

import { type PropsCaso, ROTULO } from "./partes"

/*
 * Os números, "odômetro" (escolhido em 01/01). Os números enormes giram como o
 * contador de um carro (o modo "roll" do CountUp, com desfoque de movimento)
 * quando entram na tela. Cada trecho de algarismos é um tambor, então até "3,5
 * ms" e "28/30" giram (o CountUp sozinho não sabe a vírgula). Passar o mouse
 * num número gira de novo. A frase fica ao lado do número, embaixo; sem espaço
 * (e no celular), desce para baixo dele. Com um número só, a frase cresce para
 * fazer par com ele. Em máquina fraca, o número fica parado.
 */

type Metrica = PropsCaso["caso"]["metricas"][number]

/** Colunas por quantidade de números (literais, pelo Tailwind). */
const COLUNAS = ["", "", "md:grid-cols-2", "md:grid-cols-3", "md:grid-cols-2"]

const nadaMuda = () => () => {}

/** Cada trecho de algarismos vira um tambor; o resto fica parado. */
function Tambores({ valor }: { valor: string }) {
  const leve = useSyncExternalStore(nadaMuda, maquinaLeve, () => true)
  if (leve) return <span aria-hidden>{valor}</span>
  const trechos = valor.split(/(\d+)/).filter(Boolean)
  return (
    <span aria-hidden className="inline-flex items-center whitespace-pre">
      {trechos.map((trecho, i) =>
        /^\d+$/.test(trecho) ? (
          <CountUp
            key={i}
            to={Number(trecho)}
            mode="roll"
            duration={2.2}
            delay={i * 0.12}
            easing="expo"
            replayOnHover
          />
        ) : (
          <span key={i} className="leading-none">
            {trecho}
          </span>
        ),
      )}
    </span>
  )
}

function Mostrador({ grande, metrica }: { grande: boolean; metrica: Metrica }) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:gap-x-6">
      <dt
        className={cn(
          "order-last max-w-56 text-sm text-pretty text-muted-foreground md:pb-5",
          grande &&
            "md:max-w-md md:text-2xl md:text-balance md:text-foreground",
        )}
      >
        {metrica.rotulo}
      </dt>
      <dd className="font-numeros text-7xl whitespace-nowrap lg:text-9xl">
        <Tambores valor={metrica.valor} />
        <span className="sr-only">{metrica.valor}</span>
      </dd>
    </div>
  )
}

export function Numeros({ caso, rotulos }: PropsCaso) {
  const { metricas } = caso
  if (metricas.length === 0) return null
  return (
    <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
      <h2 className={cn(ROTULO, "lg:col-span-3")}>{rotulos.numeros}</h2>
      <dl
        className={cn(
          "grid gap-x-12 gap-y-14 lg:col-span-9",
          COLUNAS[Math.min(metricas.length, 4)],
        )}
      >
        {metricas.map((m) => (
          <Mostrador
            key={m.rotulo}
            grande={metricas.length === 1}
            metrica={m}
          />
        ))}
      </dl>
    </section>
  )
}
