"use client"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * História 1, moldura: o problema abre em letra grande na largura toda,
 * como a abertura da história do projeto, e o resultado fecha no mesmo
 * desenho, um degrau menor. No meio, a decisão, o texto mais longo, corre
 * em duas colunas de leitura que terminam niveladas (um parágrafo só,
 * dividido pelo navegador: nenhuma coluna sobra mais curta).
 */
export function Historia1({ caso, rotulos }: PropsMock) {
  return (
    <section className="flex flex-col gap-12 border-t border-border pt-10 md:gap-16">
      <Surgir className="flex flex-col gap-6">
        <h2 className={ROTULO}>{rotulos.problema}</h2>
        <p className="max-w-6xl text-2xl leading-8 tracking-tight text-pretty sm:text-3xl sm:leading-10 md:text-4xl md:leading-12">
          {caso.problema}
        </p>
      </Surgir>
      <Surgir atraso={0.1} className="flex flex-col gap-6">
        <h2 className={ROTULO}>{rotulos.decisao}</h2>
        {/* Um Surgir só: transformar um bloco partido em colunas falha. */}
        <p className="columns-1 gap-x-12 text-lg leading-relaxed text-pretty text-muted-foreground md:columns-2">
          {caso.decisao}
        </p>
      </Surgir>
      <Surgir className="flex flex-col gap-6 border-t border-border pt-10">
        <h2 className={ROTULO}>{rotulos.resultado}</h2>
        <p className="max-w-5xl text-xl leading-8 tracking-tight text-pretty sm:text-2xl sm:leading-9 md:text-3xl md:leading-11">
          {caso.resultado}
        </p>
      </Surgir>
    </section>
  )
}
