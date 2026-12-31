"use client"

import { type ReactNode } from "react"

import { type PropsPagina, Numero, ROTULO, Surgir } from "./partes"

/**
 * Uma seção: fio em cima, rótulo parado à esquerda e o conteúdo ao lado. O
 * rótulo não acompanha a rolagem (preso, ele parecia se arrastar; 31/12).
 */
function Secao({ children, lado }: { children: ReactNode; lado: ReactNode }) {
  return (
    <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-3">{lado}</div>
      <div className="lg:col-span-9">{children}</div>
    </section>
  )
}

/** Os números soltos no espaço, contando quando aparecem (CountUp). */
export function Numeros({ projeto, rotulos }: Omit<PropsPagina, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.numeros}</h2>}>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
        {projeto.metricas.map((m, i) => (
          <Surgir key={m.rotulo} atraso={i * 0.08}>
            <div className="flex flex-col-reverse gap-3">
              <dt className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </dt>
              <dd className="font-numeros text-6xl leading-none md:text-7xl">
                <Numero valor={m.valor} />
              </dd>
            </div>
          </Surgir>
        ))}
      </dl>
    </Secao>
  )
}
