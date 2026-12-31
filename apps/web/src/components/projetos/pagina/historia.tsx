"use client"

import { type PropsPagina, Surgir } from "./partes"

/**
 * A descrição: o primeiro parágrafo como abertura, grande e na largura
 * toda; o resto embaixo, em duas colunas de leitura alinhadas a ela.
 */
export function Historia({ projeto }: Pick<PropsPagina, "projeto">) {
  const [abertura, ...resto] = projeto.descricao
  return (
    <section className="flex flex-col gap-12 border-t border-border pt-10 md:gap-16">
      <Surgir>
        <p className="max-w-6xl text-2xl leading-8 tracking-tight text-balance sm:text-3xl sm:leading-9 md:text-4xl md:leading-11 xl:text-5xl xl:leading-14">
          {abertura}
        </p>
      </Surgir>
      {resto.length > 0 ? (
        <Surgir atraso={0.1}>
          {/* Um Surgir só: transformar um bloco partido em colunas falha. */}
          <div className="columns-1 space-y-6 gap-x-12 text-lg leading-relaxed text-muted-foreground md:columns-2">
            {resto.map((paragrafo) => (
              <p key={paragrafo} className="text-pretty">
                {paragrafo}
              </p>
            ))}
          </div>
        </Surgir>
      ) : null}
    </section>
  )
}
