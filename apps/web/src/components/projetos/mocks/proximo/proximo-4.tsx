"use client"

import gsap from "gsap"
import { useInView } from "motion/react"
import { useEffect, useRef } from "react"

import { decodificar } from "@/components/inicio/embaralhar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, linkProjeto, ROTULO } from "../partes"

/*
 * Próximo 4, "terminal": o fim da página é uma linha de terminal. Quando
 * entra na tela, `cd ../{slug}` se digita e o nome do projeto decifra, na
 * mesma rima do `cd projetos/{slug}` do topo. Ao lado do nome, uma seta
 * só em traço fino (a mesma linha das setas da mídia) se desenha depois
 * que o nome assenta (31/12). No hover, o cursor fino vira o cursor de
 * bloco da marca e pisca, a seta acende em vinho e avança, e o laser corre
 * sob o nome.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/** Digita o comando e decifra o nome quando o bloco entra na tela. */
function useEntrada({ comando, nome }: { comando: string; nome: string }) {
  const raiz = useRef<HTMLAnchorElement>(null)
  const linha = useRef<HTMLSpanElement>(null)
  const titulo = useRef<HTMLSpanElement>(null)
  const visto = useInView(raiz, { margin: "0px 0px -15% 0px", once: true })
  useEffect(() => {
    const [cmd, nom] = [linha.current, titulo.current]
    if (!cmd || !nom || matchMedia(PARADO).matches) return
    // Fora da tela, os dois esperam vazios (o HTML chega inteiro).
    if (!visto) {
      cmd.textContent = ""
      nom.textContent = ""
      return
    }
    const estado = { feito: 0 }
    const tempo = gsap
      .timeline()
      .to(estado, {
        duration: comando.length * 0.045,
        ease: "none",
        feito: comando.length,
        onUpdate: () => {
          cmd.textContent = comando.slice(0, Math.round(estado.feito))
        },
      })
      .add(
        decodificar({
          atraso: 0.15,
          escrever: (parcial) => {
            nom.textContent = parcial
          },
          final: nome,
        }),
      )
    return () => {
      tempo.kill()
      cmd.textContent = comando
      nom.textContent = nome
    }
  }, [visto, comando, nome])
  return { linha, raiz, titulo, visto }
}

/**
 * A seta: haste longa e ponta aberta, em traço fino (cresce com o nome),
 * desenhada da haste para a ponta ao aparecer. Sem `non-scaling-stroke`:
 * com ele o Chrome ignora o `pathLength` do tracejado e a seta sai pela
 * metade.
 */
function Seta({ visto }: { visto: boolean }) {
  const traco = cn(
    "transition-[stroke-dashoffset] ease-out-expo motion-reduce:transition-none",
    visto ? "[stroke-dashoffset:0]" : "[stroke-dashoffset:1]",
  )
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[0.42em] w-auto shrink-0 translate-y-[0.06em] text-foreground/45 transition-[color,translate,filter] duration-500 ease-out-expo group-hover:translate-x-[0.12em] group-hover:text-vinho-claro group-hover:drop-shadow-md group-hover:drop-shadow-vinho-claro/50 group-focus-visible:translate-x-[0.12em] group-focus-visible:text-vinho-claro"
    >
      <path
        d="M2 12H61"
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.5}
        className={cn(traco, "delay-700 duration-700")}
      />
      <path
        d="M50 2l11 10-11 10"
        pathLength={1}
        strokeDasharray={1}
        strokeWidth={1.5}
        className={cn(traco, "delay-1300 duration-500")}
      />
    </svg>
  )
}

export function Proximo4({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  const comando = `cd ../${alvo?.slug ?? ""}`
  const nome = alvo?.nome ?? ""
  const { linha, raiz, titulo, visto } = useEntrada({ comando, nome })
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
        <span className="relative">
          {/* O invisível segura o espaço enquanto as letras trocam. */}
          <span aria-hidden className="invisible">
            {nome}
          </span>
          <span ref={titulo} aria-hidden className="absolute inset-0">
            {nome}
          </span>
          <span className="sr-only">{nome}</span>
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
