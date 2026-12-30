"use client"

import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 6, "acordeão" (30/12): as linhas da página de projetos
 * (lista-projetos.tsx), agora com os casos. Número em mono, título, data e
 * o primeiro número; a linha abre quando o mouse para nela (ou com o foco
 * do teclado) e mostra a tela do caso, o resumo e os números. O vídeo do
 * caso roda mudo só com a linha aberta e na tela. No celular, linhas
 * simples: miniatura e texto, sem abrir.
 */

const dois = (n: number) => String(n).padStart(2, "0")

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** Vídeo só do tablet para cima, sem movimento reduzido e em máquina boa. */
const podeTocar = () =>
  !maquinaLeve() &&
  matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)")
    .matches

/** Toca o vídeo, mudo, enquanto a linha está aberta e na tela. */
function useTocarAberto(aberta: boolean) {
  const filme = useRef<HTMLVideoElement>(null)
  const [pronto, setPronto] = useState(false)
  useEffect(() => {
    const atual = filme.current
    if (!atual || !aberta || !podeTocar()) return
    const olho = new IntersectionObserver(([entrada]) => {
      if (entrada?.isIntersecting) atual.play().catch(() => {})
      else atual.pause()
    })
    olho.observe(atual)
    return () => {
      olho.disconnect()
      atual.pause()
      atual.currentTime = 0
    }
  }, [aberta])
  return { filme, pronto, setPronto }
}

/**
 * A tela do caso inteira, sem corte, sobre uma cópia dela borrada (o
 * cartão "inteira" de /casos); o vídeo, se houver, entra por cima.
 */
function Capa({ aberta, caso }: { aberta: boolean; caso: CasoCartao }) {
  const { filme, pronto, setPronto } = useTocarAberto(aberta)
  if (!caso.foto) return null
  return (
    <span className="relative block aspect-video overflow-hidden rounded-xl border border-border bg-card">
      <Image
        src={caso.foto}
        alt=""
        fill
        sizes="96px"
        className="scale-125 object-cover opacity-60 blur-2xl"
      />
      <Image
        src={caso.foto}
        alt=""
        fill
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-contain object-top"
      />
      {caso.video ? (
        <video
          ref={filme}
          src={caso.video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          onPlaying={() => setPronto(true)}
          onPause={() => setPronto(false)}
          className={cn(
            "absolute inset-0 size-full bg-void/40 object-contain backdrop-blur-2xl transition-opacity duration-500",
            pronto ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </span>
  )
}

/** O que a linha aberta mostra: a tela, o resumo, os números e o link. */
function Detalhe({
  aberta,
  caso,
  ler,
}: {
  aberta: boolean
  caso: CasoCartao
  ler: string
}) {
  return (
    <span className="grid grid-cols-12 gap-10 pb-8 pl-16">
      <span className="col-span-5">
        <Capa aberta={aberta} caso={caso} />
      </span>
      <span className="col-span-7 flex flex-col gap-5 py-1">
        <span className="text-pretty text-muted-foreground">{caso.resumo}</span>
        {caso.metricas.length > 0 ? (
          <span className="grid max-w-md grid-cols-2 gap-4 border-t border-border pt-4">
            {caso.metricas.slice(0, 2).map((m) => (
              <span key={m.rotulo}>
                <span className="block font-numeros text-4xl">{m.valor}</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {m.rotulo}
                </span>
              </span>
            ))}
          </span>
        ) : null}
        <span className="mt-auto flex justify-end font-mono text-xs text-vinho-claro">
          {ler} →
        </span>
      </span>
    </span>
  )
}

/** A data e o primeiro número do caso, em mono, na ponta direita. */
function Ponta({ caso }: { caso: CasoCartao }) {
  const metrica = caso.metricas[0]
  return (
    <span className="flex max-w-xs shrink-0 flex-col items-end gap-1.5 text-right font-mono text-xs">
      {metrica ? (
        <span className="truncate text-muted-foreground">
          <span className="text-foreground">{metrica.valor}</span>{" "}
          {metrica.rotulo}
        </span>
      ) : null}
      <span className="text-muted-foreground">{caso.data}</span>
    </span>
  )
}

interface PropsLinha {
  aberta: boolean
  abrir: () => void
  caso: CasoCartao
  indice: number
  ler: string
}

/** Do tablet para cima: a linha que abre, como a de /projetos. */
function LinhaAcordeao({ aberta, abrir, caso, indice, ler }: PropsLinha) {
  return (
    <Link
      href={linkCaso(caso.slug)}
      aria-expanded={aberta}
      onFocus={(e) => {
        // Só o foco do teclado abre; o do toque deixaria o clique navegar.
        if (e.currentTarget.matches(":focus-visible")) abrir()
      }}
      onClick={(e) => {
        // No toque (tablet), o primeiro toque só abre a linha.
        if (aberta) return
        e.preventDefault()
        abrir()
      }}
      className="hidden outline-none focus-visible:bg-card md:block"
    >
      <span className="flex items-center gap-x-6 py-6">
        <span className="w-10 shrink-0 font-mono text-sm text-vinho-claro">
          {dois(indice + 1)}
        </span>
        <span
          className={cn(
            "min-w-0 flex-1 text-3xl font-semibold tracking-tight text-balance transition-colors lg:text-4xl",
            aberta && "text-vinho-claro",
          )}
        >
          {caso.titulo}
        </span>
        <Ponta caso={caso} />
      </span>
      <span
        className={cn(
          "grid transition-all duration-500 ease-out-expo",
          aberta ? "linhas-abertas" : "linhas-fechadas",
        )}
      >
        <span className="overflow-hidden">
          <Detalhe aberta={aberta} caso={caso} ler={ler} />
        </span>
      </span>
    </Link>
  )
}

/** No celular: miniatura e texto, e o toque leva direto ao caso. */
function LinhaCelular({ caso, indice }: Pick<PropsLinha, "caso" | "indice">) {
  const metrica = caso.metricas[0]
  return (
    <Link href={linkCaso(caso.slug)} className="flex gap-4 py-5 md:hidden">
      {caso.foto ? (
        <span className="relative aspect-4/5 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="80px"
            className="object-cover object-left-top"
          />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-1.5">
        <span className="font-mono text-xs text-vinho-claro">
          {dois(indice + 1)} · {caso.data}
        </span>
        <span className="text-lg leading-snug font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        {metrica ? (
          <span className="truncate font-mono text-xs text-muted-foreground">
            <span className="text-foreground">{metrica.valor}</span>{" "}
            {metrica.rotulo}
          </span>
        ) : null}
      </span>
    </Link>
  )
}

/** A linha aberta, que muda quando o mouse para numa linha (120 ms). */
function useAberta() {
  const [aberta, setAberta] = useState(0)
  const espera = useRef(0)
  const agendar = (i: number) => {
    clearTimeout(espera.current)
    espera.current = window.setTimeout(() => setAberta(i), 120)
  }
  const cancelar = () => clearTimeout(espera.current)
  useEffect(() => () => clearTimeout(espera.current), [])
  return { aberta, agendar, cancelar, setAberta }
}

export function Casos6({ projeto, rotulos }: PropsMock) {
  const { aberta, agendar, cancelar, setAberta } = useAberta()
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section
      data-mock-casos
      className="flex flex-col gap-6 border-t border-border pt-10"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {dois(casos.length)}
        </span>
      </h2>
      <ol onPointerLeave={cancelar}>
        {casos.map((caso, i) => (
          <li
            key={caso.slug}
            className="border-b border-border"
            onPointerMove={(e) => {
              // Só o mouse que se mexe abre: a rolagem que passa a linha
              // por baixo do cursor parado não conta.
              if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY))
                return
              if (aberta !== i) agendar(i)
            }}
          >
            <LinhaAcordeao
              aberta={aberta === i}
              abrir={() => setAberta(i)}
              caso={caso}
              indice={i}
              ler={rotulos.ler}
            />
            <LinhaCelular caso={caso} indice={i} />
          </li>
        ))}
      </ol>
    </section>
  )
}
