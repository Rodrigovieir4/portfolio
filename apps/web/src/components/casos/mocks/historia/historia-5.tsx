"use client"

import { useTrava } from "@/components/projetos/pagina/use-trava"
import { cn } from "@/lib/utils"

import { type PropsMock } from "../partes"
import { type Parte, tresPartes } from "./tres-partes"

/*
 * História 5, uma parte por vez: na rima dos destaques do projeto, a página
 * trava com a seção no meio da tela e a rolagem passa as partes (a mesma
 * trava, `use-trava.ts`). À esquerda, o nome da parte em letra grande, que
 * sobe e dá lugar ao próximo, e um traço por parte embaixo dele, o da vez
 * aceso; à direita, o texto, que troca junto. Nome e texto começam na
 * mesma linha, como o rótulo das outras seções. Sem movimento, troca sem
 * animar.
 */

/** Onde cada item da pilha fica: o da vez no lugar, os outros fora. */
function lugar(i: number, ativo: number) {
  return cn(
    "col-start-1 row-start-1 transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none",
    i === ativo ? "opacity-100" : "pointer-events-none opacity-0 blur-sm",
    i < ativo && "-translate-y-8",
    i > ativo && "translate-y-8",
  )
}

function Nomes({ ativo, partes }: { ativo: number; partes: Parte[] }) {
  return (
    <div aria-hidden className="flex flex-col gap-6">
      <p className="grid text-5xl font-semibold tracking-tight md:text-6xl">
        {partes.map((parte, i) => (
          <span key={parte.chave} className={lugar(i, ativo)}>
            {parte.rotulo}
          </span>
        ))}
      </p>
      <span className="flex items-center gap-1.5">
        {partes.map((parte, i) => (
          <span
            key={parte.chave}
            className={cn(
              "h-0.5 rounded-full transition-all duration-500 ease-out-expo motion-reduce:transition-none",
              i === ativo && "w-10 bg-vinho-claro luz-vinho-fraca",
              i < ativo && "w-3 bg-muted-foreground",
              i > ativo && "w-3 bg-border",
            )}
          />
        ))}
      </span>
    </div>
  )
}

export function Historia5(props: PropsMock) {
  const partes = tresPartes(props)
  const { ativo, secao } = useTrava(partes.length)
  return (
    <section
      ref={secao}
      className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-4">
        <Nomes ativo={ativo} partes={partes} />
      </div>
      <ol className="grid lg:col-span-8">
        {partes.map((parte, i) => (
          <li
            key={parte.chave}
            aria-current={i === ativo || undefined}
            className={cn(lugar(i, ativo), "self-start")}
          >
            <h2 className="sr-only">{parte.rotulo}</h2>
            <p className="max-w-3xl text-xl leading-relaxed text-pretty md:text-2xl md:leading-relaxed">
              {parte.texto}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
