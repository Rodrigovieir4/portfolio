"use client"

import { useInView } from "motion/react"
import { type RefObject, useEffect, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { digitar } from "@/components/inicio/digitar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import { linkCaso, Rodape, SetaMacica } from "./comum"

/*
 * Próximo, variante 1: "terminal", a mesma do fim da página de projeto.
 * Quando entra na tela, `cd ../{slug}` se digita, o título do próximo caso
 * sobe e entra em foco, e a seta maciça aparece depois, na ponta da última
 * palavra. No hover, o cursor fino vira o de bloco e pisca, a seta deita e
 * acende, e o laser corre sob o título. Embaixo, a linha fina com "Todos os
 * casos" e a posição na lista. No último caso, o alvo é o anterior.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/** Digita o comando quando o bloco entra na tela; o resto vai por CSS. */
function useEntrada(comando: string) {
  const raiz = useRef<HTMLAnchorElement>(null)
  const linha = useRef<HTMLSpanElement>(null)
  const visto = useInView(raiz, { margin: "0px 0px -15% 0px", once: true })
  useEffect(() => {
    const cmd = linha.current
    if (!cmd || matchMedia(PARADO).matches) return
    // Fora da tela, o comando espera vazio (o HTML chega inteiro).
    if (!visto) {
      cmd.textContent = ""
      return
    }
    const escrever = (texto: string) => {
      cmd.textContent = texto
    }
    const tempo = digitar({ escrever, final: comando, porLetra: 0.045 })
    return () => {
      tempo.kill()
      cmd.textContent = comando
    }
  }, [visto, comando])
  return { linha, raiz, visto }
}

function Comando({
  comando,
  linha,
  rotulo,
}: {
  comando: string
  linha: RefObject<HTMLSpanElement | null>
  rotulo: string
}) {
  return (
    <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <span
        aria-hidden
        className="font-mono text-sm break-all text-muted-foreground transition-colors duration-500 group-hover:text-foreground group-focus-visible:text-foreground"
      >
        <span className="text-vinho-claro">❯</span>{" "}
        <span ref={linha}>{comando}</span>
        <span className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-vinho-claro transition-[width] duration-300 ease-out-expo group-hover:w-2 group-focus-visible:w-2 motion-safe:group-hover:cursor-terminal motion-safe:group-focus-visible:cursor-terminal" />
      </span>
      <span className={ROTULO}>{rotulo}</span>
    </span>
  )
}

/** O título do alvo, com a seta na ponta e o projeto e a data embaixo. */
function Titulo({ alvo, visto }: { alvo: CasoCartao; visto: boolean }) {
  const entra = visto
    ? "translate-y-0 opacity-100 blur-none"
    : "motion-safe:translate-y-[0.3em] motion-safe:opacity-0 motion-safe:blur-sm"
  return (
    <>
      <span className="max-w-5xl text-4xl font-semibold tracking-tight text-balance md:text-6xl lg:text-7xl">
        <span
          className={cn(
            "inline-block transition-[opacity,translate,filter] delay-500 duration-1000 ease-out-expo motion-reduce:transition-none",
            entra,
          )}
        >
          {alvo.titulo}
          <span
            className={cn(
              "ml-3 inline-block align-middle transition-[opacity,scale] delay-1000 duration-700 ease-out-expo motion-reduce:transition-none md:ml-5",
              visto
                ? "scale-100 opacity-100"
                : "motion-safe:scale-50 motion-safe:opacity-0",
            )}
          >
            <SetaMacica />
          </span>
        </span>
      </span>
      <span className="font-mono text-xs text-muted-foreground">
        {alvo.projeto} · {alvo.data}
      </span>
    </>
  )
}

export function Proximo1({ caso, rotulos }: PropsMock) {
  const { anterior, proximo } = caso.vizinhos
  const alvo = proximo ?? anterior
  const comando = `cd ../${alvo?.slug ?? ""}`
  const { linha, raiz, visto } = useEntrada(comando)
  if (!alvo) return null
  return (
    <section className="flex flex-col gap-6">
      <Link
        ref={raiz}
        href={linkCaso(alvo.slug)}
        className="group flex flex-col gap-5 border-t border-border pt-10"
      >
        <Comando
          comando={comando}
          linha={linha}
          rotulo={proximo ? rotulos.proximo : rotulos.anterior}
        />
        <Titulo alvo={alvo} visto={visto} />
        <span
          aria-hidden
          className="h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      </Link>
      <Rodape caso={caso} rotulos={rotulos} />
    </section>
  )
}
