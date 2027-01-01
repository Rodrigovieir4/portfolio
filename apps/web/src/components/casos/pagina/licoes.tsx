"use client"

import { useTrava } from "@/components/projetos/pagina/use-trava"
import { cn } from "@/lib/utils"

import { type PropsCaso, ROTULO } from "./partes"

/*
 * As lições, uma por vez (escolhidas em 01/01): a lição da vez em letra bem
 * grande à direita; à esquerda, o rótulo e um traço por lição, como nos
 * stories. Passa pela rolagem (pedido, 01/01: antes passava sozinha a cada 6
 * s): a página trava com a seção no meio da tela, como nos destaques do projeto
 * (`use-trava.ts`), e cada passo da roda acende o próximo traço e traz a
 * próxima lição; depois da última, a rolagem solta.
 */

/** Um traço por lição; acesos até o da vez. */
function Tracos(props: { ativa: number; total: number }) {
  const { ativa, total } = props
  return (
    <div aria-hidden className="flex max-w-60 gap-2">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
        >
          <span
            className={cn(
              "absolute inset-0 origin-left bg-vinho-claro transition-[scale] duration-500 ease-out-expo motion-reduce:transition-none",
              i <= ativa ? "scale-x-100" : "scale-x-0",
            )}
          />
        </span>
      ))}
    </div>
  )
}

export function Licoes({ caso, rotulos }: PropsCaso) {
  const total = caso.licoes.length
  const { ativo, secao } = useTrava(total)
  if (total === 0) return null
  return (
    <section
      ref={secao}
      className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="flex flex-col gap-4 lg:col-span-3">
        <h2 className={ROTULO}>{rotulos.licoes}</h2>
        <Tracos ativa={ativo} total={total} />
      </div>
      <ol className="grid lg:col-span-9">
        {caso.licoes.map((licao, i) => (
          <li
            key={licao}
            aria-current={i === ativo || undefined}
            className={cn(
              "col-start-1 row-start-1 text-3xl leading-tight tracking-tight text-pretty transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none md:text-4xl md:leading-tight md:text-balance xl:text-5xl xl:leading-tight",
              i === ativo
                ? "opacity-100"
                : "pointer-events-none opacity-0 blur-sm",
              i < ativo && "-translate-y-6",
              i > ativo && "translate-y-6",
            )}
          >
            {licao}
          </li>
        ))}
      </ol>
    </section>
  )
}
