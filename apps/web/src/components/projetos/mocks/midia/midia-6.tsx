"use client"

import { motion } from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Ampliada } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { type PropsMock } from "../partes"
import { TelaSolta, VideoMudo } from "./midia-5"

/*
 * Mídia 6, "projetor" (30/12): no lg, o vídeo fica preso na coluna da
 * esquerda, logo abaixo do cabeçalho, enquanto as telas passam pela
 * direita, uma embaixo da outra. A tela que cruza o meio da janela fica
 * nítida e acesa (fio vinho e um brilho fraco); as outras esmaecem. Embaixo
 * do vídeo, um contador em mono e um fio que enche com o vinho. Sem vídeo,
 * a coluna presa projeta a tela da vez. No celular nada prende: vídeo em
 * cima, telas embaixo.
 */

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/**
 * Qual tela está mais perto do meio da janela. O site rola na área do
 * ScrollArea, não na janela.
 */
function useDaVez(total: number) {
  const lista = useRef<HTMLOListElement>(null)
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const area = areaDeRolagem()
    const el = lista.current
    if (!area || !el) return
    const medir = () => {
      let [melhor, menor] = [0, Infinity]
      for (const [i, item] of [...el.children].entries()) {
        const r = item.getBoundingClientRect()
        const distancia = Math.abs(r.top + r.height / 2 - innerHeight / 2)
        if (distancia < menor) [melhor, menor] = [i, distancia]
      }
      setAtivo(melhor)
    }
    medir()
    area.addEventListener("scroll", medir, { passive: true })
    addEventListener("resize", medir)
    return () => {
      area.removeEventListener("scroll", medir)
      removeEventListener("resize", medir)
    }
  }, [total])
  return { ativo, lista }
}

/** "❯ 03/15" e o fio que enche até a tela da vez. */
function Contador({ ativo, total }: { ativo: number; total: number }) {
  return (
    <div
      aria-hidden
      className="hidden items-center gap-4 font-mono text-xs text-muted-foreground tabular-nums lg:flex"
    >
      <span>
        <span className="text-vinho-claro">❯</span>{" "}
        <span className="text-foreground">{doisDigitos(ativo + 1)}</span>/
        {doisDigitos(total)}
      </span>
      <span className="relative h-px flex-1 bg-border">
        <motion.span
          initial={false}
          animate={{ scaleX: (ativo + 1) / total }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 origin-left bg-vinho-claro luz-vinho-fraca"
        />
      </span>
    </div>
  )
}

/** Sem vídeo: as telas no mesmo lugar, a da vez acesa; clicar amplia. */
function Projecao({
  abrir,
  ativo,
  fotos,
  rotulo,
}: {
  abrir: () => void
  ativo: number
  fotos: string[]
  rotulo: string
}) {
  return (
    <button
      type="button"
      aria-label={`${rotulo} ${ativo + 1}`}
      onClick={abrir}
      className="relative hidden aspect-16/10 w-full overflow-hidden rounded-3xl border border-border bg-card p-1.5 lg:block"
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        {fotos.map((foto, i) => (
          <span
            key={foto}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-out-expo motion-reduce:transition-none",
              i === ativo ? "opacity-100" : "opacity-0",
            )}
          >
            <TelaSolta foto={foto} sizes="60vw" />
          </span>
        ))}
      </span>
    </button>
  )
}

/** Uma tela da fileira: a da vez nítida e acesa, as outras apagadas. */
function Tela({
  abrir,
  acesa,
  ...tela
}: {
  abrir: () => void
  acesa: boolean
  foto: string
  indice: number
  rotulo: string
}) {
  return (
    <li
      className={cn(
        "flex justify-center transition-[opacity,scale] duration-700 ease-out-expo motion-reduce:transition-none",
        acesa ? "opacity-100" : "scale-[0.96] opacity-30",
      )}
    >
      <button
        type="button"
        aria-label={`${tela.rotulo} ${tela.indice + 1}`}
        aria-current={acesa || undefined}
        onClick={abrir}
        className={cn(
          "rounded-2xl border bg-card p-1 transition-[border-color,box-shadow] duration-700",
          acesa ? "border-vinho-claro/40 luz-vinho-fraca" : "border-border",
        )}
      >
        <Image
          src={tela.foto}
          alt=""
          width={0}
          height={0}
          sizes="(min-width: 1024px) 40vw, 90vw"
          className={cn(
            "h-auto max-h-[62svh] w-auto max-w-full rounded-xl transition-[filter] duration-700 motion-reduce:transition-none",
            !acesa && "blur-[2px]",
          )}
        />
      </button>
    </li>
  )
}

export function Midia6(props: PropsMock) {
  const { projeto, rotulos } = props
  const { fotos } = projeto
  const { ativo, lista } = useDaVez(fotos.length)
  const [vez, setVez] = useState<null | number>(null)
  if (!projeto.video && fotos.length === 0) return null
  return (
    <section
      aria-label={rotulos.midia.galeria}
      className="flex flex-col gap-10 lg:grid lg:grid-cols-12 lg:gap-12"
    >
      <div className={cn("lg:col-span-7", !projeto.video && "max-lg:hidden")}>
        {/* Presa sob o cabeçalho (64px), no meio do que sobra da janela. */}
        <div className="flex flex-col gap-5 lg:sticky lg:top-16 lg:h-[calc(100svh-4rem)] lg:justify-center">
          {projeto.video ? (
            <div className="rounded-3xl border border-border bg-card p-1.5 md:p-2">
              <VideoMudo {...props} className="rounded-2xl" />
            </div>
          ) : (
            <Projecao
              abrir={() => setVez(ativo)}
              ativo={ativo}
              fotos={fotos}
              rotulo={rotulos.midia.ampliar}
            />
          )}
          {fotos.length > 0 ? (
            <Contador ativo={ativo} total={fotos.length} />
          ) : null}
        </div>
      </div>
      <ol ref={lista} className="flex flex-col gap-12 lg:col-span-5 lg:py-16">
        {fotos.map((foto, i) => (
          <Tela
            key={foto}
            abrir={() => setVez(i)}
            acesa={i === ativo}
            foto={foto}
            indice={i}
            rotulo={rotulos.midia.ampliar}
          />
        ))}
      </ol>
      <Ampliada
        fotos={fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}
