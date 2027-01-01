"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { type PanInfo, motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { useState } from "react"

import { Ampliada } from "@/components/projetos/pagina/ampliada"
import { cn } from "@/lib/utils"

import { ALTURA, Laser, telasDoCaso, useLivre, VideoCaso } from "./midia-partes"
import { type CasoDaPagina, type PropsCaso, Surgir } from "./partes"

/*
 * A mídia, "carrossel em perspectiva" (escolhida em 01/01): as telas em fila, a
 * do meio de frente e as vizinhas viradas em 3D, menores e apagadas, sumindo
 * nas pontas. A fila é circular: sempre há telas dos dois lados. Clicar numa
 * vizinha traz ela para o meio; clicar na do meio amplia. Setas embaixo, as
 * setas do teclado e o arrasto no celular também passam. O vídeo do caso,
 * quando há, é a vizinha da esquerda.
 */

type Item = { foto: string; tipo: "foto" } | { tipo: "video"; video: string }

const MOLA = { damping: 30, stiffness: 220, type: "spring" } as const

const SETA =
  "flex h-11 items-center justify-center px-2 text-foreground/60 transition-[color,translate] duration-300 ease-out-expo hover:text-foreground lg:h-9"

const doisDigitos = (n: number) => String(n).padStart(2, "0")

function itensDaMidia(caso: CasoDaPagina): Item[] {
  const fotos = telasDoCaso(caso).map((foto) => ({
    foto,
    tipo: "foto" as const,
  }))
  return caso.video ? [{ tipo: "video", video: caso.video }, ...fotos] : fotos
}

/** A distância de um item ao do meio, dando a volta na fila. */
function distancia({
  i,
  meio,
  total,
}: {
  i: number
  meio: number
  total: number
}) {
  return (
    ((i - meio + total + Math.floor(total / 2)) % total) - Math.floor(total / 2)
  )
}

/** Onde fica uma carta a `k` passos do meio. */
function lugar(k: number) {
  const passos = Math.abs(k)
  return {
    opacity: passos > 3 ? 0 : 1,
    rotateY: -Math.sign(k) * 38,
    scale: 1 - Math.min(passos, 3) * 0.1,
    x: `${k * 52 + Math.sign(k) * 18}%`,
    zIndex: 10 - passos,
  }
}

function Face({ item }: { item: Item }) {
  if (item.tipo === "video")
    return <VideoCaso video={item.video} className="object-contain" />
  return (
    <Image
      src={item.foto}
      alt=""
      fill
      draggable={false}
      sizes="(min-width: 1024px) 45vw, 85vw"
      className="object-cover object-left-top"
    />
  )
}

function Carta({
  aoEscolher,
  item,
  k,
  passar,
  rotulo,
}: {
  aoEscolher: () => void
  item: Item
  k: number
  passar: (sentido: -1 | 1) => void
  rotulo: string
}) {
  const reduzido = useReducedMotion()
  const meio = k === 0
  return (
    <motion.div
      initial={false}
      animate={lugar(k)}
      transition={reduzido ? { duration: 0 } : MOLA}
      aria-hidden={Math.abs(k) > 1 || undefined}
      className="absolute inset-y-3 left-1/2 aspect-16/10 -translate-x-1/2"
    >
      <div className="group/tela relative size-full overflow-hidden rounded-2xl bg-card shadow-2xl shadow-void/60">
        <Face item={item} />
        {meio && item.tipo === "video" ? null : (
          <button
            type="button"
            tabIndex={Math.abs(k) > 1 ? -1 : 0}
            aria-label={rotulo}
            onClick={aoEscolher}
            onKeyDown={(e) => {
              const sentido = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[
                e.key as "ArrowLeft"
              ]
              if (!sentido) return
              e.preventDefault()
              passar(sentido)
            }}
            className="absolute inset-0 rounded-2xl"
          />
        )}
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 bg-void transition-opacity duration-500",
            meio ? "opacity-0" : "opacity-55",
          )}
        />
        {meio ? <Laser /> : null}
      </div>
    </motion.div>
  )
}

function Comandos({
  meio,
  passar,
  rotulos,
  total,
}: {
  meio: number
  passar: (sentido: -1 | 1) => void
  rotulos: PropsCaso["rotulos"]["midia"]
  total: number
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="font-mono text-xs text-muted-foreground tabular-nums">
        <span className="text-vinho-claro">❯</span>{" "}
        <span className="text-foreground">{doisDigitos(meio + 1)}</span>/
        {doisDigitos(total)}
      </p>
      <div className={cn("flex gap-1", total < 2 && "invisible")}>
        <button
          type="button"
          className={cn(SETA, "hover:-translate-x-0.5")}
          aria-label={rotulos.anterior}
          onClick={() => passar(-1)}
        >
          <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
        <button
          type="button"
          className={cn(SETA, "hover:translate-x-0.5")}
          aria-label={rotulos.proxima}
          onClick={() => passar(1)}
        >
          <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
        </button>
      </div>
    </div>
  )
}

function Fila({
  abrir,
  itens,
  meio,
  passar,
  rotulos,
  setMeio,
}: {
  abrir: (item: Item) => void
  itens: Item[]
  meio: number
  passar: (sentido: -1 | 1) => void
  rotulos: PropsCaso["rotulos"]
  setMeio: (i: number) => void
}) {
  const soltar = (_: unknown, { offset }: PanInfo) => {
    if (Math.abs(offset.x) > 50) passar(offset.x < 0 ? 1 : -1)
  }
  return (
    // overflow-clip, não hidden: o foco numa carta da ponta não rola a fila.
    <motion.div
      onPanEnd={soltar}
      className="relative h-56 touch-pan-y overflow-clip mask-x-from-85% perspective-distant sm:h-80 lg:h-auto lg:min-h-0 lg:flex-1"
    >
      {itens.map((item, i) => {
        const k = distancia({ i, meio, total: itens.length })
        return (
          <Carta
            key={item.tipo === "foto" ? item.foto : item.video}
            item={item}
            k={k}
            passar={passar}
            rotulo={
              k === 0
                ? rotulos.midia.ampliar
                : `${rotulos.midia.galeria} ${i + 1}/${itens.length}`
            }
            aoEscolher={() => (k === 0 ? abrir(item) : setMeio(i))}
          />
        )
      })}
    </motion.div>
  )
}

export function Midia({ caso, rotulos }: PropsCaso) {
  const livre = useLivre<HTMLElement>()
  const itens = itensDaMidia(caso)
  const telas = telasDoCaso(caso)
  const [meio, setMeio] = useState(caso.video && telas.length > 0 ? 1 : 0)
  const [vez, setVez] = useState<null | number>(null)
  if (itens.length === 0) return null
  const passar = (sentido: -1 | 1) =>
    setMeio((m) => (m + sentido + itens.length) % itens.length)
  const abrir = (item: Item) => {
    if (item.tipo === "foto") setVez(telas.indexOf(item.foto))
  }
  return (
    <section ref={livre} aria-label={rotulos.midia.galeria} className={ALTURA}>
      <Surgir atraso={0.4} className="flex size-full flex-col gap-3">
        <Fila
          abrir={abrir}
          itens={itens}
          meio={meio}
          passar={passar}
          rotulos={rotulos}
          setMeio={setMeio}
        />
        <Comandos
          meio={meio}
          passar={passar}
          rotulos={rotulos.midia}
          total={itens.length}
        />
      </Surgir>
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
