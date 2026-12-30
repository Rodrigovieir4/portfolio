"use client"

import { AnimatePresence, motion, useInView } from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import {
  type PropsMock,
  Acoes,
  Casos,
  Ficha,
  Meta,
  Numero,
  Proximo,
  ROTULO,
  Surgir,
} from "./partes"

interface Capitulo {
  destaque: boolean
  texto: string
}

/** Um capítulo: número grande, texto e (no celular) a tela embaixo. */
function Trecho(props: {
  capitulo: Capitulo
  foto?: string
  indice: number
  onAtivo: (indice: number) => void
  rotulo: string
}) {
  const { capitulo, foto, indice, onAtivo, rotulo } = props
  const ref = useRef<HTMLLIElement>(null)
  const noMeio = useInView(ref, { margin: "-45% 0px -45% 0px" })
  useEffect(() => {
    if (noMeio) onAtivo(indice)
  }, [noMeio, indice, onAtivo])
  return (
    <li
      ref={ref}
      className="flex flex-col justify-center gap-5 py-10 lg:min-h-[70svh]"
    >
      <span
        className={cn(
          "font-numeros text-7xl leading-none transition-colors duration-500",
          noMeio ? "text-vinho-claro" : "text-foreground/15",
        )}
      >
        {String(indice + 1).padStart(2, "0")}
      </span>
      {capitulo.destaque ? <p className={ROTULO}>{rotulo}</p> : null}
      <p
        className={cn(
          "text-pretty transition-opacity duration-500 lg:opacity-40",
          capitulo.destaque ? "text-3xl font-medium tracking-tight" : "text-xl",
          noMeio && "lg:opacity-100",
        )}
      >
        {capitulo.texto}
      </p>
      {foto ? (
        <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-border lg:hidden">
          <Image
            src={foto}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-top"
          />
        </div>
      ) : null}
    </li>
  )
}

/** A tela presa ao lado, trocando em fade com o capítulo da vez. */
function Quadro({ foto }: { foto?: string }) {
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-border bg-card luz-vinho-fraca">
      <AnimatePresence initial={false}>
        {foto ? (
          <motion.div
            key={foto}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <Image
              src={foto}
              alt=""
              fill
              sizes="50vw"
              className="object-cover object-top"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/** Os capítulos com o trilho de progresso e a tela presa ao lado. */
function Capitulos({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const [ativo, setAtivo] = useState(0)
  const capitulos: Capitulo[] = [
    ...projeto.descricao.map((texto) => ({ destaque: false, texto })),
    ...projeto.destaques.map((texto) => ({ destaque: true, texto })),
  ]
  const fotos = projeto.fotos.length > 0 ? projeto.fotos : [projeto.capa]
  const fotoDe = (i: number) => fotos[i % fotos.length]
  return (
    <section className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
      <div className="relative pl-8">
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-px bg-border"
        />
        <motion.span
          aria-hidden
          animate={{ scaleY: (ativo + 1) / capitulos.length }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-y-0 left-0 w-px origin-top bg-vinho-claro luz-vinho"
        />
        <ol>
          {capitulos.map((capitulo, i) => (
            <Trecho
              key={capitulo.texto}
              capitulo={capitulo}
              foto={fotoDe(i)}
              indice={i}
              onAtivo={setAtivo}
              rotulo={rotulos.destaques}
            />
          ))}
        </ol>
      </div>
      <div className="hidden lg:block">
        <div className="sticky top-32">
          <Quadro foto={fotoDe(ativo)} />
        </div>
      </div>
    </section>
  )
}

/** Os números em fila, contando quando aparecem (CountUp). */
function Numeros({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <section className="flex flex-col gap-8 border-y border-border py-12">
      <h2 className={ROTULO}>{rotulos.numeros}</h2>
      <dl className="grid grid-cols-2 gap-10 lg:grid-cols-4">
        {projeto.metricas.map((m, i) => (
          <Surgir key={m.rotulo} atraso={i * 0.08}>
            <div className="flex flex-col-reverse gap-3">
              <dt className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </dt>
              <dd className="font-numeros text-7xl leading-none">
                <Numero valor={m.valor} />
              </dd>
            </div>
          </Surgir>
        ))}
      </dl>
    </section>
  )
}

/**
 * Mock 5, "narrativa": a história do projeto em capítulos que acendem um
 * por vez na rolagem, com o trilho vinho enchendo do lado e a tela presa à
 * direita trocando em fade com o capítulo (motion). No celular, a tela vai
 * embaixo de cada capítulo.
 */
export function MockNarrativa({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24">
      <header className="flex flex-col gap-8">
        <Meta projeto={projeto} rotulos={rotulos} />
        <h1 className="text-7xl font-semibold tracking-tight text-balance md:text-9xl">
          {projeto.nome}
        </h1>
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <p className="text-2xl text-pretty text-foreground/85">
            {projeto.resumo}
          </p>
          <Acoes projeto={projeto} rotulos={rotulos} />
        </div>
      </header>
      <MidiaProjeto
        capa={projeto.capa}
        fotos={projeto.fotos}
        idioma={idioma}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        video={projeto.video}
      />
      <Capitulos projeto={projeto} rotulos={rotulos} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Ficha
        projeto={projeto}
        rotulos={rotulos}
        className="md:flex-row md:gap-16"
      />
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
