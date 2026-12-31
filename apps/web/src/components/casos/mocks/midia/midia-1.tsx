"use client"

import { Play } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import { useState } from "react"

import { Ampliada } from "@/components/projetos/pagina/ampliada"
import { cn } from "@/lib/utils"

import { type CasoMock, type PropsMock, Surgir } from "../partes"
import { ALTURA, Laser, SAIDA, telasDoCaso, useLivre, VideoCaso } from "./comum"

/*
 * Mídia 1, "palco": a tela escolhida ocupa o palco inteira, sem corte
 * (sobra coberta por uma cópia dela borrada), e à direita um trilho de
 * miniaturas em duas colunas. Clicar numa miniatura passa a tela para o
 * palco com uma cortina que corre da direita; clicar no palco amplia. O
 * vídeo do caso, quando há, é o primeiro item. No celular, o trilho
 * corre na horizontal embaixo do palco.
 */

type Item = { foto: string; tipo: "foto" } | { tipo: "video"; video: string }

function itensDaMidia(caso: CasoMock): Item[] {
  const fotos = telasDoCaso(caso).map((foto) => ({
    foto,
    tipo: "foto" as const,
  }))
  return caso.video ? [{ tipo: "video", video: caso.video }, ...fotos] : fotos
}

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Um item no palco: a tela sobre a cópia borrada, ou o vídeo. */
function Camada({
  aoAbrir,
  fundo,
  item,
  rotulo,
}: {
  aoAbrir: () => void
  fundo?: string
  item: Item
  rotulo: string
}) {
  const borrada = item.tipo === "foto" ? item.foto : fundo
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl bg-card">
      {borrada ? (
        <Image
          src={borrada}
          alt=""
          fill
          sizes="96px"
          className="scale-125 object-cover opacity-50 blur-2xl"
        />
      ) : null}
      {item.tipo === "video" ? (
        <VideoCaso
          video={item.video}
          className="relative bg-transparent object-contain"
        />
      ) : (
        <button
          type="button"
          aria-label={rotulo}
          onClick={aoAbrir}
          className="group/tela absolute inset-0 rounded-2xl"
        >
          <Image
            src={item.foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-contain"
          />
          <Laser />
        </button>
      )}
    </div>
  )
}

interface Par {
  anterior: number
  atual: number
}

function Palco({
  aoAbrir,
  caso,
  itens,
  par,
  rotulo,
  setPar,
}: {
  aoAbrir: (item: Item) => void
  caso: CasoMock
  itens: Item[]
  par: Par
  rotulo: string
  setPar: (f: (p: Par) => Par) => void
}) {
  const reduzido = useReducedMotion()
  const camada = (i: number) => {
    const item = itens[i] ?? itens[0]
    if (!item) return null
    return (
      <Camada
        item={item}
        fundo={caso.foto}
        rotulo={rotulo}
        aoAbrir={() => aoAbrir(item)}
      />
    )
  }
  const trocando = par.anterior !== par.atual
  return (
    <div className="relative size-full">
      {trocando ? camada(par.anterior) : null}
      <motion.div
        key={par.atual}
        initial={
          !trocando || reduzido ? false : { clipPath: "inset(0 0 0 100%)" }
        }
        animate={{ clipPath: "inset(0 0 0 0%)" }}
        transition={{ duration: 0.8, ease: SAIDA }}
        onAnimationComplete={() => setPar((p) => ({ ...p, anterior: p.atual }))}
        className="absolute inset-0"
      >
        {camada(par.atual)}
      </motion.div>
      <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-void/55 px-3 py-1 font-mono text-xs text-muted-foreground tabular-nums backdrop-blur-xl">
        <span className="text-vinho-claro">❯</span>{" "}
        <span className="text-foreground">{doisDigitos(par.atual + 1)}</span>/
        {doisDigitos(itens.length)}
      </p>
    </div>
  )
}

/** A miniatura de um item: o vídeo mostra um quadro dele e o play. */
function Miniatura({ item }: { item: Item }) {
  if (item.tipo === "foto")
    return (
      <Image
        src={item.foto}
        alt=""
        fill
        sizes="10rem"
        className="object-cover object-left-top"
      />
    )
  return (
    <>
      <video
        src={`${item.video}#t=2`}
        muted
        preload="metadata"
        aria-hidden
        className="absolute inset-0 size-full object-cover object-top"
      />
      <Play
        aria-hidden
        strokeWidth={1.5}
        className="absolute inset-0 m-auto size-6 fill-foreground/80 text-foreground/80"
      />
    </>
  )
}

function Trilho({
  atual,
  escolher,
  itens,
  rotulo,
}: {
  atual: number
  escolher: (i: number) => void
  itens: Item[]
  rotulo: string
}) {
  return (
    <ul className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:h-full lg:grid-cols-2 lg:content-start lg:overflow-x-hidden lg:overflow-y-auto lg:mask-b-from-85% lg:pr-1 lg:pb-6">
      {itens.map((item, i) => (
        <li
          key={item.tipo === "foto" ? item.foto : item.video}
          className={cn(
            "w-32 shrink-0 lg:w-auto",
            // Número ímpar: a primeira ocupa a linha e o trilho fecha sem vão.
            i === 0 && itens.length % 2 === 1 && "lg:col-span-2",
          )}
        >
          <button
            type="button"
            aria-label={`${rotulo} ${i + 1}/${itens.length}`}
            aria-pressed={i === atual}
            onClick={() => escolher(i)}
            className={cn(
              "relative block aspect-16/10 w-full overflow-hidden rounded-xl bg-card opacity-50 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100",
              i === atual && "opacity-100",
            )}
          >
            <Miniatura item={item} />
            <span
              aria-hidden
              className={cn(
                "absolute inset-0 rounded-xl ring-1 ring-vinho-claro transition-opacity duration-300 ring-inset",
                i === atual ? "opacity-100" : "opacity-0",
              )}
            />
          </button>
        </li>
      ))}
    </ul>
  )
}

export function Midia1({ caso, rotulos }: PropsMock) {
  const livre = useLivre<HTMLElement>()
  const [par, setPar] = useState<Par>({ anterior: 0, atual: 0 })
  const [vez, setVez] = useState<null | number>(null)
  const telas = telasDoCaso(caso)
  const itens = itensDaMidia(caso)
  if (itens.length === 0) return null
  const escolher = (i: number) =>
    setPar((p) => (p.atual === i ? p : { anterior: p.atual, atual: i }))
  const abrir = (item: Item) => {
    if (item.tipo === "foto") setVez(telas.indexOf(item.foto))
  }
  return (
    <section
      ref={livre}
      aria-label={rotulos.midia.galeria}
      className={cn(
        "flex flex-col gap-3 lg:grid lg:grid-cols-12 lg:gap-4",
        ALTURA,
      )}
    >
      <Surgir
        atraso={0.4}
        className="aspect-16/10 lg:col-span-9 lg:aspect-auto lg:h-full"
      >
        <Palco
          caso={caso}
          itens={itens}
          par={par}
          setPar={setPar}
          rotulo={rotulos.midia.ampliar}
          aoAbrir={abrir}
        />
      </Surgir>
      <Surgir atraso={0.55} className="lg:col-span-3 lg:h-full lg:min-h-0">
        <Trilho
          atual={par.atual}
          escolher={escolher}
          itens={itens}
          rotulo={rotulos.midia.galeria}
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
