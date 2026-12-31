"use client"

import gsap from "gsap"
import { useReducedMotion } from "motion/react"
import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { Ampliada } from "@/components/projetos/pagina/ampliada"
import { cn } from "@/lib/utils"

import { type CasoMock, type PropsMock, Surgir } from "../partes"
import {
  ALTURA,
  Laser,
  PARADO,
  telasDoCaso,
  useLivre,
  VideoCaso,
} from "./comum"

/*
 * Mídia 4, "janela": uma janela só, com o endereço do site em mono na
 * barra, que passa as telas sozinha. Cada tela desce devagar de cima a
 * baixo, como alguém rolando a página, enquanto o segmento dela na barra
 * se enche de laser; acabou, a próxima entra em fade. O mouse em cima (ou
 * o foco) pausa; os segmentos pulam direto para uma tela; clicar amplia.
 * Com movimento reduzido ou em máquina fraca, nada anda sozinho. O vídeo
 * do caso, quando há, fica em pé ao lado.
 */

/** Quanto tempo cada tela fica, em segundos. */
const DURACAO = 7

const doisDigitos = (n: number) => String(n).padStart(2, "0")

function endereco(caso: CasoMock) {
  const { site, slug } = caso.projeto
  return site ? new URL(site).host : slug
}

/** A volta das telas: enche o segmento e desce a tela; pausa no hover. */
function useVolta({ pausa, total }: { pausa: boolean; total: number }) {
  const [atual, setAtual] = useState(0)
  const enchendo = useRef<HTMLSpanElement>(null)
  const imagem = useRef<HTMLImageElement>(null)
  const volta = useRef<gsap.core.Timeline>(null)
  const pausada = useRef(pausa)
  useEffect(() => {
    if (total < 2 || matchMedia(PARADO).matches || maquinaLeve()) return
    const linha = gsap.timeline({
      onComplete: () => setAtual((a) => (a + 1) % total),
      paused: pausada.current,
    })
    const tempo = { duration: DURACAO, ease: "none" }
    linha
      .fromTo(enchendo.current, { scaleX: 0 }, { ...tempo, scaleX: 1 }, 0)
      .fromTo(
        imagem.current,
        { objectPosition: "50% 0%" },
        { ...tempo, ease: "power1.inOut", objectPosition: "50% 100%" },
        0,
      )
    volta.current = linha
    return () => {
      linha.kill()
    }
  }, [atual, total])
  useEffect(() => {
    pausada.current = pausa
    volta.current?.paused(pausa)
  }, [pausa])
  return { atual, enchendo, imagem, setAtual }
}

function Segmentos({
  atual,
  enchendo,
  rotulo,
  setAtual,
  total,
}: {
  atual: number
  enchendo: RefObject<HTMLSpanElement | null>
  rotulo: string
  setAtual: (i: number) => void
  total: number
}) {
  const reduzido = useReducedMotion()
  return (
    <div className="flex gap-1.5 px-3">
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${rotulo} ${i + 1}/${total}`}
          aria-pressed={i === atual}
          onClick={() => setAtual(i)}
          className="group/seg flex h-5 flex-1 items-center"
        >
          <span className="relative h-px w-full overflow-hidden bg-border transition-colors group-hover/seg:bg-muted-foreground">
            <span
              ref={i === atual ? enchendo : undefined}
              className={cn(
                "absolute inset-0 origin-left bg-vinho-claro",
                i < atual || (i === atual && reduzido)
                  ? "scale-x-100"
                  : "scale-x-0",
              )}
            />
          </span>
        </button>
      ))}
    </div>
  )
}

function Barra({
  atual,
  caso,
  total,
}: {
  atual: number
  caso: CasoMock
  total: number
}) {
  return (
    <p className="flex items-center justify-between gap-4 px-4 pt-3 font-mono text-xs text-muted-foreground">
      <span className="truncate">
        <span className="text-vinho-claro">❯</span> {endereco(caso)}
      </span>
      <span className="tabular-nums">
        <span className="text-foreground">{doisDigitos(atual + 1)}</span>/
        {doisDigitos(total)}
      </span>
    </p>
  )
}

function Palco({
  abrir,
  atual,
  imagem,
  rotulo,
  telas,
}: {
  abrir: () => void
  atual: number
  imagem: RefObject<HTMLImageElement | null>
  rotulo: string
  telas: string[]
}) {
  return (
    <button
      type="button"
      aria-label={rotulo}
      onClick={abrir}
      className="group/tela relative aspect-16/10 w-full overflow-hidden rounded-b-2xl lg:aspect-auto lg:min-h-0 lg:flex-1"
    >
      {telas.map((foto, i) => (
        <Image
          key={foto}
          ref={i === atual ? imagem : undefined}
          src={foto}
          alt=""
          fill
          sizes="(min-width: 1024px) 70vw, 100vw"
          className={cn(
            "object-cover object-top transition-opacity duration-700",
            i === atual ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      <Laser className="rounded-t-none" />
    </button>
  )
}

function Janela({ caso, rotulos }: Omit<PropsMock, "idioma">) {
  const telas = telasDoCaso(caso)
  const [pausa, setPausa] = useState(false)
  const [vez, setVez] = useState<null | number>(null)
  const { atual, enchendo, imagem, setAtual } = useVolta({
    pausa,
    total: telas.length,
  })
  return (
    <div
      onPointerEnter={() => setPausa(true)}
      onPointerLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
      className="flex min-w-0 flex-1 flex-col gap-2 rounded-2xl border border-border bg-card"
    >
      <Barra atual={atual} caso={caso} total={telas.length} />
      <Segmentos
        atual={atual}
        enchendo={enchendo}
        rotulo={rotulos.midia.galeria}
        setAtual={setAtual}
        total={telas.length}
      />
      <Palco
        abrir={() => setVez(atual)}
        atual={atual}
        imagem={imagem}
        rotulo={rotulos.midia.ampliar}
        telas={telas}
      />
      <Ampliada
        fotos={telas}
        nome={caso.projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </div>
  )
}

export function Midia4({ caso, rotulos }: PropsMock) {
  const livre = useLivre<HTMLElement>()
  if (telasDoCaso(caso).length === 0) return null
  return (
    <section
      ref={livre}
      aria-label={rotulos.midia.galeria}
      className={cn("flex flex-col gap-4 lg:flex-row", ALTURA)}
    >
      <Surgir atraso={0.4} className="flex min-w-0 flex-1">
        <Janela caso={caso} rotulos={rotulos} />
      </Surgir>
      {caso.video ? (
        <Surgir
          atraso={0.55}
          className="aspect-16/10 overflow-hidden rounded-2xl lg:order-first lg:aspect-auto lg:h-full lg:w-[calc(var(--livre,24rem)*0.8)] lg:shrink-0"
        >
          <VideoCaso video={caso.video} />
        </Surgir>
      ) : null}
    </section>
  )
}
