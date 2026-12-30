"use client"

import gsap from "gsap"
import { AnimatePresence, motion, useInView } from "motion/react"
import {
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { cn } from "@/lib/utils"

import { Secao } from "../mock-cinema"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 6, "um por vez" (30/12): um destaque de cada vez, em letra
 * grande, com o contador `01 / 04` em mono e uma barra vinho por item,
 * como um story. Enquanto a seção está na tela, a barra do atual enche e
 * passa para o próximo; o mouse em cima ou o foco seguram. Clicar numa
 * barra (ou as setas do teclado nela) leva ao item. Todos ficam na lista,
 * para o leitor de tela; só um aparece. Sem movimento, a lista inteira
 * aparece, parada.
 */

/** Quanto cada destaque fica na tela, em segundos. */
const TEMPO = 6
const SAIDA = [0.16, 1, 0.3, 1] as const

const nadaMuda = () => () => {}

/** Movimento permitido; no servidor, não (tudo parado e visível). */
function useMovimento() {
  return useSyncExternalStore(
    nadaMuda,
    () => matchMedia("(prefers-reduced-motion: no-preference)").matches,
    () => false,
  )
}

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** As palavras sobem do desfoque, uma atrás da outra; a saída é rápida. */
const FRASE = {
  dentro: { opacity: 1, transition: { staggerChildren: 0.022 } },
  fora: { opacity: 0, transition: { duration: 0.35, ease: SAIDA } },
}
const PALAVRA = {
  dentro: {
    filter: "blur(0px)",
    opacity: 1,
    transition: { duration: 0.9, ease: SAIDA },
    y: "0%",
  },
  fora: { filter: "blur(8px)", opacity: 0, y: "30%" },
}

function Frase({ ativa, item }: { ativa: boolean; item: string }) {
  return (
    <motion.li
      initial={false}
      animate={ativa ? "dentro" : "fora"}
      variants={FRASE}
      className={cn(
        "col-start-1 row-start-1 text-3xl leading-tight tracking-tight text-balance md:text-4xl lg:text-5xl lg:leading-tight",
        !ativa && "pointer-events-none",
      )}
    >
      {item.split(" ").map((palavra, i) => (
        // A mesma palavra pode repetir na frase: a posição entra na chave.
        <span key={`${i}-${palavra}`}>
          {i > 0 ? " " : null}
          <motion.span variants={PALAVRA} className="inline-block">
            {palavra}
          </motion.span>
        </span>
      ))}
    </motion.li>
  )
}

/**
 * A barra do atual enche em `TEMPO` segundos e passa para o próximo; as
 * de trás ficam cheias, as da frente vazias. Escrito direto no elemento.
 */
function useBarras({
  ativo,
  rodando,
  setAtivo,
  total,
}: {
  ativo: number
  rodando: boolean
  setAtivo: (mudar: (a: number) => number) => void
  total: number
}) {
  const barras = useRef<(HTMLSpanElement | null)[]>([])
  const enchendo = useRef<gsap.core.Tween | null>(null)
  useEffect(() => {
    for (const [i, barra] of barras.current.entries())
      if (barra) gsap.set(barra, { scaleX: i <= ativo ? 1 : 0 })
    const atual = barras.current[ativo]
    if (!atual) return
    const tween = gsap.fromTo(
      atual,
      { scaleX: 0 },
      {
        duration: TEMPO,
        ease: "none",
        onComplete: () => setAtivo((a) => (a + 1) % total),
        paused: true,
        scaleX: 1,
      },
    )
    enchendo.current = tween
    return () => {
      tween.kill()
    }
  }, [ativo, setAtivo, total])
  useEffect(() => {
    const tween = enchendo.current
    if (rodando) tween?.play()
    else tween?.pause()
  }, [ativo, rodando])
  return (i: number, barra: HTMLSpanElement | null) => {
    barras.current[i] = barra
  }
}

function Contador({ ativo, total }: { ativo: number; total: number }) {
  return (
    <p aria-hidden className="flex font-mono text-xs tabular-nums">
      <span className="relative overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={ativo}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.5, ease: SAIDA }}
            className="block text-foreground"
          >
            {doisDigitos(ativo + 1)}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="text-muted-foreground">
        &nbsp;/ {doisDigitos(total)}
      </span>
    </p>
  )
}

function Barras({
  ativo,
  guardar,
  ir,
  total,
}: {
  ativo: number
  guardar: (i: number, barra: HTMLSpanElement | null) => void
  ir: (i: number, focar?: boolean) => void
  total: number
}) {
  const teclas = (e: KeyboardEvent) => {
    const passo = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!passo) return
    e.preventDefault()
    ir(ativo + passo, true)
  }
  return (
    <div className="flex flex-1 gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          data-barra={i}
          aria-label={`${doisDigitos(i + 1)} / ${doisDigitos(total)}`}
          aria-current={i === ativo ? "step" : undefined}
          onClick={() => ir(i)}
          onKeyDown={teclas}
          className="group/barra flex-1 cursor-pointer py-3"
        >
          <span className="block h-px bg-border transition-colors group-hover/barra:bg-muted-foreground">
            <span
              ref={(el) => guardar(i, el)}
              className={cn(
                "block h-px origin-left bg-vinho-claro",
                i === ativo && "luz-vinho-fraca",
              )}
            />
          </span>
        </button>
      ))}
    </div>
  )
}

/** O palco: um destaque por vez, com contador e barras em cima. */
function Palco({ itens }: { itens: string[] }) {
  const total = itens.length
  const raiz = useRef<HTMLDivElement>(null)
  const [ativo, setAtivo] = useState(0)
  const [segurando, setSegurando] = useState(false)
  const visto = useInView(raiz, { amount: 0.5 })
  const rodando = visto && !segurando
  const guardar = useBarras({ ativo, rodando, setAtivo, total })
  const ir = (i: number, focar = false) => {
    const alvo = (i + total) % total
    setAtivo(alvo)
    if (focar)
      raiz.current
        ?.querySelector<HTMLElement>(`[data-barra="${alvo}"]`)
        ?.focus()
  }
  return (
    <div
      ref={raiz}
      className="flex flex-col gap-8 md:gap-10"
      onPointerEnter={() => setSegurando(true)}
      onPointerLeave={() => setSegurando(false)}
      onFocus={() => setSegurando(true)}
      onBlur={() => setSegurando(false)}
    >
      <div className="flex h-4 items-center gap-6">
        <Contador ativo={ativo} total={total} />
        <Barras ativo={ativo} guardar={guardar} ir={ir} total={total} />
      </div>
      <ol className="grid">
        {itens.map((item, i) => (
          <Frase key={item} ativa={i === ativo} item={item} />
        ))}
      </ol>
    </div>
  )
}

/** Sem movimento: a lista inteira, com o mesmo contador em mono. */
function Lista({ itens }: { itens: string[] }) {
  return (
    <ol className="flex flex-col gap-10">
      {itens.map((item, i) => (
        <li key={item} className="flex flex-col gap-3">
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {doisDigitos(i + 1)} / {doisDigitos(itens.length)}
          </span>
          <span className="text-2xl leading-snug tracking-tight text-balance md:text-3xl">
            {item}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function Destaques6({ projeto, rotulos }: PropsMock) {
  const movimento = useMovimento()
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.destaques}</h2>}>
      {movimento ? (
        <Palco itens={projeto.destaques} />
      ) : (
        <Lista itens={projeto.destaques} />
      )}
    </Secao>
  )
}
