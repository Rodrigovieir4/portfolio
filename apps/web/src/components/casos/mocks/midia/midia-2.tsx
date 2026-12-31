"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { type RefObject, useEffect, useRef, useState } from "react"

import { Ampliada } from "@/components/projetos/pagina/ampliada"
import { cn } from "@/lib/utils"

import { type PropsMock } from "../partes"
import { ALTURA, SAIDA, Tela, telasDoCaso, useLivre, VideoCaso } from "./comum"

/*
 * Mídia 2, "faixa": todas as telas lado a lado numa faixa da mesma
 * altura, que corre na horizontal (arrasto no celular e no trackpad, as
 * setas embaixo, ou o Tab passando de tela em tela) e encaixa no começo
 * de cada uma. O vídeo do caso entra primeiro, em pé. A ponta direita
 * some num degradê enquanto há mais telas. Na abertura, as telas chegam
 * da direita uma atrás da outra. Clicar numa tela amplia.
 */

const SETA =
  "flex h-11 items-center justify-center px-2 text-foreground/60 transition-[color,opacity,translate] duration-300 ease-out-expo hover:text-foreground disabled:pointer-events-none disabled:opacity-25 lg:h-9"

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Qual tela está no começo da faixa e se ela chegou ao fim. */
function usePosicao(trilho: RefObject<HTMLUListElement | null>) {
  const [estado, setEstado] = useState({ fim: false, primeiro: 0 })
  useEffect(() => {
    const ul = trilho.current
    if (!ul) return
    const medir = () => {
      const itens = [...ul.children] as HTMLElement[]
      const primeiro = itens.findIndex(
        (li) => li.offsetLeft >= ul.scrollLeft - 8,
      )
      const fim = ul.scrollLeft >= ul.scrollWidth - ul.clientWidth - 4
      setEstado({ fim, primeiro: Math.max(0, primeiro) })
    }
    medir()
    ul.addEventListener("scroll", medir, { passive: true })
    return () => ul.removeEventListener("scroll", medir)
  }, [trilho])
  return estado
}

function Comandos({
  posicao: { fim, primeiro },
  rotulos,
  trilho,
  total,
}: {
  posicao: { fim: boolean; primeiro: number }
  rotulos: PropsMock["rotulos"]["midia"]
  total: number
  trilho: RefObject<HTMLUListElement | null>
}) {
  const ir = (sentido: -1 | 1) => {
    const ul = trilho.current
    const alvo = ul?.children[primeiro + sentido] as HTMLElement | undefined
    ul?.scrollTo({ left: alvo?.offsetLeft ?? 0 })
  }
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="font-mono text-xs text-muted-foreground tabular-nums">
        <span className="text-vinho-claro">❯</span>{" "}
        <span className="text-foreground">{doisDigitos(primeiro + 1)}</span>/
        {doisDigitos(total)}
      </p>
      <div className="flex gap-1">
        <button
          type="button"
          className={cn(SETA, "hover:-translate-x-0.5")}
          aria-label={rotulos.anterior}
          disabled={primeiro === 0}
          onClick={() => ir(-1)}
        >
          <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
        <button
          type="button"
          className={cn(SETA, "hover:translate-x-0.5")}
          aria-label={rotulos.proxima}
          disabled={fim}
          onClick={() => ir(1)}
        >
          <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
      </div>
    </div>
  )
}

/** Cada tela chega da direita, uma depois da outra. */
function useChegada() {
  const reduzido = useReducedMotion()
  return (i: number) => ({
    initial: reduzido ? false : { opacity: 0, x: 80 },
    transition: { delay: 0.4 + i * 0.07, duration: 0.9, ease: SAIDA },
    viewport: { once: true },
    whileInView: { opacity: 1, x: 0 },
  })
}

/** A faixa: o vídeo em pé primeiro, depois as telas. */
function Faixa({
  caso,
  fim,
  rotulo,
  setVez,
  trilho,
}: {
  caso: PropsMock["caso"]
  fim: boolean
  rotulo: string
  setVez: (i: number) => void
  trilho: RefObject<HTMLUListElement | null>
}) {
  const chegada = useChegada()
  const comVideo = caso.video ? 1 : 0
  return (
    <ul
      ref={trilho}
      className={cn(
        "relative flex h-56 min-h-0 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 motion-reduce:scroll-auto sm:h-80 lg:h-auto lg:flex-1",
        !fim && "mask-r-from-80%",
      )}
    >
      {caso.video ? (
        <motion.li
          {...chegada(0)}
          className="aspect-4/5 h-full shrink-0 snap-start overflow-hidden rounded-2xl"
        >
          <VideoCaso video={caso.video} />
        </motion.li>
      ) : null}
      {telasDoCaso(caso).map((foto, i) => (
        <motion.li
          key={foto}
          {...chegada(i + comVideo)}
          className="aspect-16/10 h-full shrink-0 snap-start"
        >
          <Tela
            foto={foto}
            rotulo={`${rotulo} ${i + 1}`}
            sizes="(min-width: 1024px) 40vw, 80vw"
            aoAbrir={() => setVez(i)}
            className="size-full"
          />
        </motion.li>
      ))}
    </ul>
  )
}

export function Midia2({ caso, rotulos }: PropsMock) {
  const livre = useLivre<HTMLElement>()
  const trilho = useRef<HTMLUListElement>(null)
  const [vez, setVez] = useState<null | number>(null)
  const posicao = usePosicao(trilho)
  const telas = telasDoCaso(caso)
  const total = telas.length + (caso.video ? 1 : 0)
  if (total === 0) return null
  return (
    <section
      ref={livre}
      aria-label={rotulos.midia.galeria}
      className={cn("flex flex-col gap-3", ALTURA)}
    >
      <Faixa
        caso={caso}
        fim={posicao.fim}
        rotulo={rotulos.midia.ampliar}
        setVez={setVez}
        trilho={trilho}
      />
      <Comandos
        posicao={posicao}
        rotulos={rotulos.midia}
        trilho={trilho}
        total={total}
      />
      <Ampliada
        fotos={telas}
        nome={caso.projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}
