"use client"

import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { useCalmo } from "./calmo"
import { type PropsCaso } from "./partes"
import { type Parte, tresPartes } from "./tres-partes"

/*
 * A história, holofote (escolhida em 01/01): as três partes em letra grande,
 * uma embaixo da outra, com o rótulo embutido no começo da frase. Só a parte
 * que está no meio da tela fica acesa; as outras esperam apagadas e acendem
 * quando chegam lá. Sem `sticky` e sem prender a rolagem. Calmo, tudo aceso.
 */

/** A parte que cruza a faixa do meio da área que rola. */
function useAcesa() {
  const lista = useRef<HTMLDivElement>(null)
  const [acesa, setAcesa] = useState(0)
  useEffect(() => {
    const el = lista.current
    const area = areaDeRolagem()
    if (!el || !area) return
    const partes = [...el.querySelectorAll("[data-parte]")]
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas)
          if (entrada.isIntersecting) setAcesa(partes.indexOf(entrada.target))
      },
      { root: area, rootMargin: "-45% 0px -45% 0px" },
    )
    for (const parte of partes) observador.observe(parte)
    return () => observador.disconnect()
  }, [])
  return { acesa, lista }
}

function Trecho({ acesa, parte }: { acesa: boolean; parte: Parte }) {
  return (
    <div
      data-parte
      className={cn(
        "max-w-6xl text-2xl leading-snug tracking-tight text-pretty transition-colors duration-700 ease-out-expo motion-reduce:transition-none sm:text-3xl md:text-4xl md:leading-tight",
        acesa ? "text-foreground" : "text-foreground/20",
      )}
    >
      <h2
        className={cn(
          "mr-4 inline-flex -translate-y-[0.2em] items-center gap-2 align-middle font-mono text-xs tracking-widest uppercase transition-colors duration-700 motion-reduce:transition-none",
          acesa ? "text-vinho-claro" : "text-muted-foreground/60",
        )}
      >
        <span aria-hidden>❯</span>
        {parte.rotulo}
      </h2>
      <p className="inline">{parte.texto}</p>
    </div>
  )
}

export function Historia(props: PropsCaso) {
  const { acesa, lista } = useAcesa()
  const calmo = useCalmo()
  return (
    <section className="border-t border-border pt-10">
      <div ref={lista} className="flex flex-col gap-12 md:gap-16">
        {tresPartes(props).map((parte, i) => (
          <Trecho
            key={parte.chave}
            acesa={calmo || i === acesa}
            parte={parte}
          />
        ))}
      </div>
    </section>
  )
}
