"use client"

import { useEffect, useRef } from "react"

import { decodificar } from "@/components/inicio/embaralhar"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { useCalmo } from "../historia/movimento"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Lições 1, lista com o ❯: rótulo à esquerda, como as outras seções, e as
 * lições em letra grande à direita, separadas por fios. Quando a lista
 * entra na tela, cada lição é decodificada, uma depois da outra, como saída
 * de terminal. A frase de verdade fica sempre no lugar (o leitor de tela lê
 * ela, e a linha não pula): só fica transparente enquanto a capa embaralha
 * por cima. Calmo, aparecem prontas.
 */

/** Decodifica a frase quando ela entra na tela, depois de `atraso` s. */
function useDecodificar(p: { atraso: number; texto: string }) {
  const { atraso, texto } = p
  const base = useRef<HTMLSpanElement>(null)
  const capa = useRef<HTMLSpanElement>(null)
  const calmo = useCalmo()
  useEffect(() => {
    const frase = base.current
    const sobre = capa.current
    if (!frase || !sobre || calmo) return
    let animacao: ReturnType<typeof decodificar> | undefined
    const pronto = () => {
      frase.style.color = ""
      sobre.textContent = ""
    }
    frase.style.color = "transparent"
    const escrever = (t: string) => {
      if (t === texto) pronto()
      else sobre.textContent = t
    }
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada?.isIntersecting) return
        observador.disconnect()
        animacao = decodificar({ atraso, escrever, final: texto })
      },
      { root: areaDeRolagem(), rootMargin: "0px 0px -15% 0px" },
    )
    observador.observe(frase)
    return () => {
      observador.disconnect()
      animacao?.kill()
      pronto()
    }
  }, [atraso, calmo, texto])
  return { base, capa }
}

function Licao({ atraso, texto }: { atraso: number; texto: string }) {
  const { base, capa } = useDecodificar({ atraso, texto })
  return (
    <li className="group grid grid-cols-[1.25rem_1fr] gap-x-4 border-b border-border py-6 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[2rem_1fr] md:gap-x-6 md:py-8">
      <span
        aria-hidden
        className="font-mono text-lg leading-8 text-vinho-claro transition-transform duration-300 ease-out-expo group-hover:translate-x-1 md:text-2xl md:leading-10"
      >
        ❯
      </span>
      <p className="relative overflow-hidden text-xl leading-8 tracking-tight text-pretty md:text-3xl md:leading-10">
        <span ref={base}>{texto}</span>
        <span
          ref={capa}
          aria-hidden
          className="absolute inset-0 text-muted-foreground"
        />
      </p>
    </li>
  )
}

export function Licoes1({ caso, rotulos }: PropsMock) {
  if (caso.licoes.length === 0) return null
  return (
    <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
      <h2 className={cn(ROTULO, "lg:col-span-3")}>{rotulos.licoes}</h2>
      <ol className="flex flex-col lg:col-span-9">
        {caso.licoes.map((licao, i) => (
          <Licao key={licao} atraso={i * 0.35} texto={licao} />
        ))}
      </ol>
    </section>
  )
}
