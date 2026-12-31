"use client"

import { type RefObject, useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { cn } from "@/lib/utils"

import { useCalmo } from "../historia/movimento"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Lições 2, uma por vez: a lição da vez em letra bem grande à direita; à
 * esquerda, o rótulo e um traço por lição, como nos stories: o da vez
 * enche em 6 s e passa para a próxima (dá a volta no fim). Pausa com o
 * mouse ou o foco na seção e fora da tela; clicar num traço leva direto à
 * lição. Calmo, não passa sozinha: só pelos traços.
 */

const DURACAO = 6000

/** Se a seção está na tela e sem mouse nem foco nela. */
function useLivre(secao: RefObject<HTMLElement | null>) {
  const livre = useRef({ foco: false, mouse: false, tela: false })
  useEffect(() => {
    const el = secao.current
    if (!el) return
    const estado = livre.current
    const observador = new IntersectionObserver(
      ([entrada]) => {
        estado.tela = entrada?.isIntersecting ?? false
      },
      { root: areaDeRolagem() },
    )
    observador.observe(el)
    const ouvintes: [string, () => void][] = [
      ["pointerenter", () => (estado.mouse = true)],
      ["pointerleave", () => (estado.mouse = false)],
      ["focusin", () => (estado.foco = true)],
      ["focusout", () => (estado.foco = false)],
    ]
    for (const [nome, fn] of ouvintes) el.addEventListener(nome, fn)
    return () => {
      observador.disconnect()
      for (const [nome, fn] of ouvintes) el.removeEventListener(nome, fn)
    }
  }, [secao])
  return livre
}

/** A lição da vez e os traços, que enchem quadro a quadro. */
function useVez(total: number) {
  const secao = useRef<HTMLElement>(null)
  const tracos = useRef<(HTMLSpanElement | null)[]>([])
  const [ativa, setAtiva] = useState(0)
  const livre = useLivre(secao)
  const calmo = useCalmo()
  useEffect(() => {
    const encher = (i: number, quanto: number) => {
      const traco = tracos.current[i]
      if (traco) traco.style.scale = `${quanto} 1`
    }
    for (let i = 0; i < total; i++)
      encher(i, i < ativa || (calmo && i === ativa) ? 1 : 0)
    if (calmo || total < 2) return
    let quadro = 0
    let antes = performance.now()
    let feito = 0
    const passo = (agora: number) => {
      const { foco, mouse, tela } = livre.current
      if (tela && !foco && !mouse) feito += (agora - antes) / DURACAO
      antes = agora
      encher(ativa, Math.min(feito, 1))
      if (feito >= 1) setAtiva((ativa + 1) % total)
      else quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [ativa, calmo, livre, total])
  return { ativa, ir: setAtiva, secao, tracos }
}

type Vez = Omit<ReturnType<typeof useVez>, "secao">

function Tracos(props: { rotulo: string; total: number; vez: Vez }) {
  const { rotulo, total, vez } = props
  return (
    <nav aria-label={rotulo} className="flex max-w-60 gap-2">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${rotulo} ${i + 1}`}
          aria-current={i === vez.ativa || undefined}
          onClick={() => vez.ir(i)}
          className="group/traco flex h-9 flex-1 items-center"
        >
          <span className="relative h-0.5 w-full overflow-hidden rounded-full bg-border transition-colors group-hover/traco:bg-muted-foreground">
            <span
              ref={(el) => {
                vez.tracos.current[i] = el
              }}
              className="absolute inset-0 origin-left scale-x-0 bg-vinho-claro"
            />
          </span>
        </button>
      ))}
    </nav>
  )
}

export function Licoes2({ caso, rotulos }: PropsMock) {
  const total = caso.licoes.length
  const { secao, ...vez } = useVez(total)
  if (total === 0) return null
  return (
    <section
      ref={secao}
      className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="flex flex-col gap-4 lg:col-span-3">
        <h2 className={ROTULO}>{rotulos.licoes}</h2>
        <Tracos rotulo={rotulos.licoes} total={total} vez={vez} />
      </div>
      <ol className="grid lg:col-span-9">
        {caso.licoes.map((licao, i) => (
          <li
            key={licao}
            aria-current={i === vez.ativa || undefined}
            className={cn(
              "col-start-1 row-start-1 text-3xl leading-tight tracking-tight text-pretty transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none md:text-4xl md:leading-tight md:text-balance xl:text-5xl xl:leading-tight",
              i === vez.ativa
                ? "opacity-100"
                : "pointer-events-none opacity-0 blur-sm",
              i < vez.ativa && "-translate-y-6",
              i > vez.ativa && "translate-y-6",
            )}
          >
            {licao}
          </li>
        ))}
      </ol>
    </section>
  )
}
