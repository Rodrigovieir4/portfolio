"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Ampliada } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { type PropsMock, Surgir } from "../partes"

/*
 * Mídia 5, "mosaico" (30/12), na linha "minimalismo, mas tudo bem
 * trabalhado": o vídeo num ladrilho grande e as telas numa grade de
 * tamanhos variados (bento), com respiro e fio fino em cada peça. No hover,
 * o laser corre a borda, a tela chega um pouco mais perto e o número dela
 * aparece em mono. Passou de seis peças, a última vira "+N" e abre a
 * galeria ali. Cada tela cabe inteira, sem corte, solta sobre o fundo
 * escuro com o pontilhado do site (print largo ou de celular). No celular,
 * duas colunas.
 */

/** Quantas peças cabem bem no mosaico, contando o vídeo. */
const PECAS = 6

/**
 * O vídeo de apresentação, como na mídia 1: começa sozinho e sem som (o
 * som fica nos controles); com movimento reduzido ou em máquina fraca,
 * espera o play. Serve aos mocks 5, 6 e 7.
 */
export function VideoMudo({
  className,
  idioma,
  projeto,
  rotulos,
}: PropsMock & { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (maquinaLeve()) return
    el.muted = true
    el.play().catch(() => undefined)
  }, [])
  return (
    <video
      ref={ref}
      src={projeto.video}
      poster={projeto.capa}
      controls
      muted
      loop
      playsInline
      preload="none"
      className={cn("block aspect-video w-full bg-background", className)}
    >
      {/* Sem fala: o texto já está na tela; a legenda avisa a trilha. */}
      <track
        kind="captions"
        src={`/projetos/legenda-${idioma}.vtt`}
        srcLang={idioma}
        label={rotulos.midia.legenda}
      />
    </video>
  )
}

/**
 * A tela inteira, sem corte, solta sobre o fundo escuro da peça, com o
 * pontilhado do site atrás: vale para o print largo e para o de celular.
 * Serve também ao 6 e ao 7.
 */
export function TelaSolta({
  className,
  foto,
  sizes,
}: {
  className?: string
  foto: string
  sizes: string
}) {
  return (
    <span className="absolute inset-0 flex items-center justify-center p-2.5 md:p-4">
      <span aria-hidden className="absolute inset-0 fundo-pontos" />
      <Image
        src={foto}
        alt=""
        width={0}
        height={0}
        draggable={false}
        sizes={sizes}
        className={cn(
          "relative h-auto max-h-full w-auto max-w-full rounded-md shadow-2xl shadow-void/70",
          className,
        )}
      />
    </span>
  )
}

/** Fundo das peças abaixo do topo, conforme quantas sobram na fileira. */
const BAIXO = [
  [],
  ["lg:col-span-12 lg:h-96"],
  ["lg:col-span-7", "lg:col-span-5"],
  ["lg:col-span-5", "lg:col-span-4", "lg:col-span-3"],
]

/**
 * O lugar de cada peça na grade. No lg: a primeira ocupa 8 colunas e duas
 * linhas, duas ao lado dela, e até três embaixo, de larguras diferentes.
 * No celular, duas colunas; a última sobra inteira quando a conta é ímpar.
 */
function forma({ n, vaga }: { n: number; vaga: number }) {
  if (vaga === 0)
    return n === 1
      ? "col-span-2 lg:col-span-12"
      : "col-span-2 lg:col-span-8 lg:row-span-2"
  const sozinha = vaga === n - 1 && (n - 1) % 2 === 1
  const celular = sozinha ? "col-span-2 aspect-video" : "aspect-4/3"
  if (vaga <= 2) {
    const alta = n === 2 ? "lg:row-span-2" : ""
    return cn(celular, "lg:col-span-4 lg:aspect-auto", alta)
  }
  const fileira = BAIXO[n - 3] ?? []
  return cn(celular, "lg:aspect-auto lg:h-72", fileira[vaga - 3])
}

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Uma tela do mosaico: laser na borda e zoom leve no hover; clicar amplia. */
function Ladrilho({
  abrir,
  ...peca
}: {
  abrir: () => void
  foto: string
  grande: boolean
  indice: number
  mais: number
  rotulo: string
}) {
  return (
    <button
      type="button"
      aria-label={`${peca.rotulo} ${peca.indice + 1}`}
      onClick={abrir}
      className="group relative block size-full rounded-2xl border border-border bg-card p-1 text-left"
    >
      <span className="relative block size-full overflow-hidden rounded-xl bg-background">
        <TelaSolta
          foto={peca.foto}
          sizes={
            peca.grande
              ? "(min-width: 1024px) 60vw, 100vw"
              : "(min-width: 1024px) 40vw, 50vw"
          }
          className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        {peca.mais > 0 ? (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70 font-numeros text-5xl transition-colors duration-500 group-hover:bg-background/50 md:text-7xl">
            +{peca.mais}
          </span>
        ) : (
          <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/80 px-3 pt-8 pb-2 font-mono text-xs opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
            <span className="text-vinho-claro">❯</span>{" "}
            {doisDigitos(peca.indice + 1)}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </button>
  )
}

/** As telas que entram no mosaico; a última leva o "+N" quando sobra. */
function vagasDeFoto({ fotos, video }: { fotos: string[]; video: boolean }) {
  const lugares = PECAS - (video ? 1 : 0)
  const mostradas = fotos.slice(0, lugares)
  const sobra = fotos.length - lugares + 1
  return mostradas.map((foto, indice) => ({
    foto,
    indice,
    mais: fotos.length > lugares && indice === lugares - 1 ? sobra : 0,
  }))
}

export function Midia5(props: PropsMock) {
  const { projeto, rotulos } = props
  const [vez, setVez] = useState<null | number>(null)
  const video = Boolean(projeto.video)
  const vagas = vagasDeFoto({ fotos: projeto.fotos, video })
  const n = vagas.length + (video ? 1 : 0)
  if (n === 0) return null
  const inicio = video ? 1 : 0
  return (
    <section
      aria-label={rotulos.midia.galeria}
      className="grid grid-cols-2 gap-2 md:gap-3 lg:grid-cols-12"
    >
      {video ? (
        <Surgir className={forma({ n, vaga: 0 })}>
          <div className="rounded-2xl border border-border bg-card p-1 md:p-1.5">
            <VideoMudo {...props} className="rounded-xl" />
          </div>
        </Surgir>
      ) : null}
      {vagas.map((peca, i) => (
        <Surgir
          key={peca.foto}
          atraso={(inicio + i) * 0.06}
          className={cn(
            forma({ n, vaga: inicio + i }),
            !video && i === 0 && "aspect-16/10",
          )}
        >
          <Ladrilho
            {...peca}
            grande={!video && i === 0}
            rotulo={rotulos.midia.ampliar}
            abrir={() => setVez(peca.indice)}
          />
        </Surgir>
      ))}
      <Ampliada
        fotos={projeto.fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}
