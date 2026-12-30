"use client"

import gsap from "gsap"
import Image from "next/image"
import { type PointerEvent, useRef } from "react"

import { ScrollVelocity } from "@/components/reactbits/scroll-velocity"
import { Link } from "@/i18n/navigation"

import {
  type PropsMock,
  type Vizinho,
  linkProjeto,
  useAreaDeRolagem,
} from "../partes"

/*
 * Próximo 7, "faixa": uma linha sem fim, fina e apagada, no ritmo da
 * rolagem (ScrollVelocity do React Bits): "próximo projeto ❯ Nome ❯ ...".
 * Com o mouse em cima, ela acende e a capa pequena acompanha o cursor.
 * Embaixo, à direita, o link de verdade, pequeno, para teclado e leitor.
 */

const TAMANHO = "clamp(1.75rem, 4vw, 3.25rem)"

/** O ❯ menor e apagado, como o texto; acende junto com a faixa. */
const SETA = (
  <span className="inline-block scale-75 text-vinho-claro/50 transition-colors duration-700 group-hover/faixa:text-vinho-claro">
    ❯
  </span>
)

/** A capa pequena ao lado do cursor, com um atraso macio (só com mouse). */
function useSeguir() {
  const capa = useRef<HTMLSpanElement>(null)
  const ir = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null)
  const mover = (e: PointerEvent<HTMLElement>) => {
    const el = capa.current
    if (!el || e.pointerType !== "mouse") return
    const caixa = e.currentTarget.getBoundingClientRect()
    // Acima e à direita do cursor, sem passar da borda da faixa.
    const limite = caixa.width - el.offsetWidth
    const x = Math.min(e.clientX - caixa.left + 20, limite)
    const y = e.clientY - caixa.top - 20
    const parado = matchMedia("(prefers-reduced-motion: reduce)").matches
    const tempo = { duration: parado ? 0 : 0.5, ease: "power3" }
    ir.current ??= {
      x: gsap.quickTo(el, "x", tempo),
      y: gsap.quickTo(el, "y", tempo),
    }
    // Entrando, a capa nasce no cursor em vez de vir voando do canto.
    const pular = e.type === "pointerenter"
    ir.current.x(x, pular ? x : undefined)
    ir.current.y(y, pular ? y : undefined)
  }
  return { capa, mover }
}

/** A linha que corre: o rótulo em minúsculas, o ❯ vinho e o nome. */
function Faixa({ alvo, rotulo }: { alvo: Vizinho; rotulo: string }) {
  const area = useAreaDeRolagem()
  // Mesma altura da faixa (linha 1 × fonte), para não pular ao montar.
  if (!area) return <div className="h-[clamp(1.75rem,4vw,3.25rem)]" />
  const linha = (
    <span>
      <span className="lowercase">{rotulo}</span> {SETA} {alvo.nome}
    </span>
  )
  return (
    <ScrollVelocity
      scrollContainerRef={area}
      texts={[linha]}
      velocity={24}
      separator={SETA}
      fadeEdges
      fontSize={TAMANHO}
      fontWeight={200}
      scrollerClassName="tracking-tight"
    />
  )
}

export function Proximo7({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { capa, mover } = useSeguir()
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  if (!alvo) return null
  const rotulo = proximo ? rotulos.proximo : rotulos.anterior
  const seta = (
    <span
      aria-hidden
      className="text-vinho-claro transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
    >
      {proximo ? "→" : "←"}
    </span>
  )
  return (
    <div className="flex flex-col gap-6 border-t border-border pt-10">
      {/* A faixa leva para o mesmo lugar com o mouse; teclado e leitor
          usam o link de baixo, então ela sai da ordem de foco. */}
      <Link
        aria-hidden
        tabIndex={-1}
        href={linkProjeto(alvo.slug)}
        onPointerEnter={mover}
        onPointerMove={mover}
        className="group/faixa relative block text-muted-foreground/50 transition-colors duration-700 hover:text-foreground"
      >
        <Faixa alvo={alvo} rotulo={rotulo} />
        <span ref={capa} className="pointer-events-none absolute top-0 left-0">
          <span className="relative block aspect-video w-36 -translate-y-full scale-90 overflow-hidden rounded-lg opacity-0 shadow-2xl ring-1 shadow-background ring-foreground/10 transition-[opacity,scale] duration-500 ease-out-expo group-hover/faixa:scale-100 group-hover/faixa:opacity-100 md:w-44">
            {alvo.capa ? (
              <Image
                src={alvo.capa}
                alt=""
                fill
                sizes="176px"
                className="object-cover"
              />
            ) : (
              <span className="absolute inset-0 bloco-vinho" />
            )}
          </span>
        </span>
      </Link>
      <Link
        href={linkProjeto(alvo.slug)}
        className="group flex items-center gap-3 self-end font-mono text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <span className="sr-only">{rotulo}:</span>
        {proximo ? null : seta}
        {alvo.nome}
        {proximo ? seta : null}
      </Link>
    </div>
  )
}
