"use client"

import gsap from "gsap"
import { useInView } from "motion/react"
import { useEffect, useRef } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsPagina, linkProjeto, ROTULO } from "./partes"

/*
 * O próximo projeto, "terminal": o fim da página é uma linha de terminal.
 * Quando entra na tela, `cd ../{slug}` se digita, na mesma rima do
 * `cd projetos/{slug}` do topo, e o nome sobe de leve e entra em foco (o
 * decifrar saiu, 31/12: ele quis algo mais simples). Ao lado do nome, a
 * seta (escolhida em 31/12): maciça, no peso do nome, apontando ↗; ela
 * entra depois do nome. No hover, o cursor fino vira o cursor de bloco da
 * marca e pisca, a seta deita para → e acende, e o laser corre sob o nome.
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
    const estado = { feito: 0 }
    const tempo = gsap.to(estado, {
      duration: comando.length * 0.045,
      ease: "none",
      feito: comando.length,
      onUpdate: () => {
        cmd.textContent = comando.slice(0, Math.round(estado.feito))
      },
    })
    return () => {
      tempo.kill()
      cmd.textContent = comando
    }
  }, [visto, comando])
  return { linha, raiz, visto }
}

/** A seta maciça: aponta ↗, entra depois do nome e no hover deita →. */
function Seta({ visto }: { visto: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "transition-[opacity,scale] delay-1000 duration-700 ease-out-expo motion-reduce:transition-none",
        visto
          ? "scale-100 opacity-100"
          : "motion-safe:scale-50 motion-safe:opacity-0",
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="block size-[0.56em] -rotate-45 text-foreground/40 transition-[rotate,color,filter] duration-500 ease-spring group-hover:rotate-0 group-hover:text-vinho-claro group-hover:drop-shadow-md group-hover:drop-shadow-vinho-claro/50 group-focus-visible:rotate-0 group-focus-visible:text-vinho-claro motion-reduce:transition-none"
      >
        <path d="M3 10.4h12.6l-4.5-4.5 2.3-2.3L21.8 12l-8.4 8.4-2.3-2.3 4.5-4.5H3z" />
      </svg>
    </span>
  )
}

export function Proximo({ projeto, rotulos }: Omit<PropsPagina, "idioma">) {
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  const comando = `cd ../${alvo?.slug ?? ""}`
  const { linha, raiz, visto } = useEntrada(comando)
  if (!alvo) return null
  return (
    <Link
      ref={raiz}
      href={linkProjeto(alvo.slug)}
      className="group flex flex-col gap-5 border-t border-border pt-10"
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <span
          aria-hidden
          className="font-mono text-sm text-muted-foreground transition-colors duration-500 group-hover:text-foreground group-focus-visible:text-foreground"
        >
          <span className="text-vinho-claro">❯</span>{" "}
          <span ref={linha}>{comando}</span>
          {/* Fino em repouso, como o do topo; de bloco no hover. */}
          <span className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-vinho-claro transition-[width] duration-300 ease-out-expo group-hover:w-2 group-focus-visible:w-2 motion-safe:group-hover:cursor-terminal motion-safe:group-focus-visible:cursor-terminal" />
        </span>
        <span className={ROTULO}>
          {proximo ? rotulos.proximo : rotulos.anterior}
        </span>
      </span>
      <span className="flex items-center gap-5 text-5xl font-semibold tracking-tighter md:gap-8 md:text-8xl">
        {/* Entra logo depois do comando digitado. */}
        <span
          className={cn(
            "transition-[opacity,translate,filter] delay-500 duration-1000 ease-out-expo motion-reduce:transition-none",
            visto
              ? "translate-y-0 opacity-100 blur-none"
              : "motion-safe:translate-y-[0.3em] motion-safe:opacity-0 motion-safe:blur-sm",
          )}
        >
          {alvo.nome}
        </span>
        <Seta visto={visto} />
      </span>
      <span
        aria-hidden
        className="h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </Link>
  )
}
