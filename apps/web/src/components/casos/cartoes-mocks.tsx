"use client"

import Image from "next/image"
import { useEffect, useState, useSyncExternalStore } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/**
 * Opções de cartão para a página de casos, para o Rodrigo escolher (29/11:
 * "quanto mais vídeo ou imagem no cartão, melhor", com ar premium). Troca
 * pelo endereço: `?card=` cheio (a padrão), poster, metrica, moldura,
 * revelar, vidro, lista, cinema ou mosaico. Escolhida uma, as outras saem
 * deste arquivo. Quando o caso tiver vídeo, ele entra no lugar das fotos.
 */
const OPCOES = [
  "cheio",
  "poster",
  "metrica",
  "moldura",
  "revelar",
  "vidro",
  "lista",
  "cinema",
  "mosaico",
] as const
type Opcao = (typeof OPCOES)[number]

const semAviso = () => () => {}
function opcaoDoEndereco(): Opcao {
  const pedida = new URLSearchParams(location.search).get("card")
  return OPCOES.find((nome) => nome === pedida) ?? "cheio"
}

export interface CasoCartao {
  data: string
  fotos: string[]
  metrica?: { rotulo: string; valor: string }
  resumo: string
  slug: string
  stack: string[]
  titulo: string
}
interface Props {
  caso: CasoCartao
  indice: number
  ler: string
}

/**
 * As fotos do caso passando em fade lento, uma a cada 4 s, com zoom leve no
 * hover do cartão. Véu: "base" escurece só o pé, para o texto por cima.
 */
function Midia({
  fotos,
  veu = "nenhum",
}: {
  fotos: string[]
  veu?: "base" | "forte" | "nenhum"
}) {
  const [vez, setVez] = useState(0)
  useEffect(() => {
    if (fotos.length < 2) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const passo = window.setInterval(
      () => setVez((atual) => (atual + 1) % fotos.length),
      4000,
    )
    return () => window.clearInterval(passo)
  }, [fotos.length])
  return (
    <span aria-hidden className="absolute inset-0 overflow-hidden">
      {fotos.map((foto, indice) => (
        <Image
          key={foto}
          src={foto}
          alt=""
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={cn(
            "object-cover object-top troca-foto group-hover:scale-105",
            indice === vez ? "opacity-100" : "opacity-0",
          )}
        />
      ))}
      {veu === "base" ? (
        <span className="absolute inset-0 bg-linear-to-t from-void via-void/40 via-35% to-transparent to-60%" />
      ) : null}
      {veu === "forte" ? (
        <span className="absolute inset-0 bg-linear-to-t from-void/90 via-void/50 to-void/30" />
      ) : null}
    </span>
  )
}

const rota = (slug: string) => ({
  params: { slug },
  pathname: "/casos/[slug]" as const,
})

const PILHA = "font-mono text-xs text-foreground/70"

/** Cheio: a foto ocupa o cartão inteiro; o texto fica no pé, sobre o véu. */
function Cheio({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl p-6"
    >
      <Midia fotos={caso.fotos} veu="base" />
      <span className="relative flex flex-col gap-2">
        <span className={PILHA}>{caso.stack.slice(0, 3).join(" · ")}</span>
        <span className="text-2xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="line-clamp-2 text-sm text-pretty text-foreground/75">
          {caso.resumo}
        </span>
      </span>
    </Link>
  )
}

/** Pôster: só o título grande; o resumo sobe no hover. */
function Poster({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-3/4 flex-col justify-end overflow-hidden rounded-2xl p-7"
    >
      <Midia fotos={caso.fotos} veu="base" />
      <span className="relative flex flex-col gap-3">
        <span className={PILHA}>{caso.data}</span>
        <span className="text-3xl leading-tight font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="grid linhas-fechadas text-sm text-pretty text-foreground/75 opacity-0 transition-all duration-500 group-hover:linhas-abertas group-hover:opacity-100">
          <span className="overflow-hidden">{caso.resumo}</span>
        </span>
      </span>
    </Link>
  )
}

/** Métrica: o número do caso em destaque no alto, o título no pé. */
function Metrica({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-4/5 flex-col justify-between overflow-hidden rounded-2xl p-6"
    >
      <Midia fotos={caso.fotos} veu="forte" />
      <span className="relative flex flex-col gap-1">
        <span className="font-numeros text-6xl font-semibold tracking-tight">
          {caso.metrica?.valor}
        </span>
        <span className="max-w-56 text-sm text-foreground/75">
          {caso.metrica?.rotulo}
        </span>
      </span>
      <span className="relative text-2xl font-semibold tracking-tight text-balance">
        {caso.titulo}
      </span>
    </Link>
  )
}

/** Moldura: a foto quase inteira, como uma impressão, e a legenda embaixo. */
function Moldura({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group flex flex-col gap-4 rounded-2xl bg-card p-2 transition-colors hover:bg-foreground/5"
    >
      <span className="relative aspect-4/3 overflow-hidden rounded-xl">
        <Midia fotos={caso.fotos} />
      </span>
      <span className="flex flex-col gap-1 px-3 pb-3">
        <span className="text-xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {caso.data} · {caso.stack.slice(0, 2).join(" · ")}
        </span>
      </span>
    </Link>
  )
}

/** Revelar: só a foto e o título; no hover, um painel de vidro sobe. */
function Revelar({ caso, ler }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl"
    >
      <Midia fotos={caso.fotos} />
      <span className="relative m-3 flex flex-col gap-2 rounded-xl bg-void/55 p-5 backdrop-blur-xl">
        <span className="text-xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="grid linhas-fechadas transition-all duration-500 group-hover:linhas-abertas">
          <span className="flex flex-col gap-3 overflow-hidden text-sm text-pretty text-foreground/75">
            {caso.resumo}
            <span className="font-mono text-xs text-vinho-claro">{ler} →</span>
          </span>
        </span>
      </span>
    </Link>
  )
}

/** Vidro: a foto inteira e uma barra de vidro fosco flutuando no pé. */
function Vidro({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden rounded-2xl"
    >
      <Midia fotos={caso.fotos} />
      <span className="relative m-3 flex flex-col gap-2 rounded-xl border border-foreground/10 bg-foreground/5 p-5 backdrop-blur-2xl backdrop-saturate-150">
        <span className={PILHA}>{caso.stack.slice(0, 3).join(" · ")}</span>
        <span className="text-xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="line-clamp-2 text-sm text-pretty text-foreground/75">
          {caso.resumo}
        </span>
      </span>
    </Link>
  )
}

/** Lista: um por linha, foto grande à esquerda e o texto ao lado. */
function Lista({ caso, indice, ler }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group grid items-center gap-8 md:grid-cols-12"
    >
      <span className="relative aspect-video overflow-hidden rounded-2xl md:col-span-8">
        <Midia fotos={caso.fotos} />
      </span>
      <span className="flex flex-col gap-3 md:col-span-4">
        <span className="font-mono text-sm text-vinho-claro">
          {String(indice + 1).padStart(2, "0")}
        </span>
        <span className="text-3xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
        <span className="text-pretty text-muted-foreground">{caso.resumo}</span>
        <span className="font-mono text-xs text-muted-foreground">{ler} →</span>
      </span>
    </Link>
  )
}

/** Cinema: tela larga, um por linha, o título no centro como um letreiro. */
function Cinema({ caso }: Props) {
  return (
    <Link
      href={rota(caso.slug)}
      className="group relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl p-8 text-center md:aspect-21/9"
    >
      <Midia fotos={caso.fotos} veu="forte" />
      <span className="relative flex max-w-2xl flex-col items-center gap-4">
        <span className={PILHA}>
          {caso.data} · {caso.metrica?.valor} {caso.metrica?.rotulo}
        </span>
        <span className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          {caso.titulo}
        </span>
      </span>
    </Link>
  )
}

const CARTOES: Record<Opcao, (props: Props) => React.ReactNode> = {
  cheio: Cheio,
  cinema: Cinema,
  lista: Lista,
  metrica: Metrica,
  // O mosaico usa o cartão cheio; muda só a grade.
  mosaico: Cheio,
  moldura: Moldura,
  poster: Poster,
  revelar: Revelar,
  vidro: Vidro,
}

const GRADES: Record<Opcao, string> = {
  cheio: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  cinema: "flex flex-col gap-6",
  lista: "flex flex-col gap-16",
  metrica: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  mosaico: "grid gap-5 md:grid-cols-2 lg:grid-cols-3 grade-mosaico",
  moldura: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  poster: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  revelar: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
  vidro: "grid gap-5 md:grid-cols-2 lg:grid-cols-3",
}

/** A grade dos casos, na opção de cartão pedida pelo endereço. */
export function GradeCasos({
  casos,
  ler,
}: {
  casos: CasoCartao[]
  ler: string
}) {
  const opcao = useSyncExternalStore(
    semAviso,
    opcaoDoEndereco,
    () => "cheio" as const,
  )
  const Cartao = CARTOES[opcao]
  return (
    <ul className={cn("mt-16", GRADES[opcao])}>
      {casos.map((caso, indice) => (
        <li key={caso.slug}>
          <Cartao caso={caso} indice={indice} ler={ler} />
        </li>
      ))}
    </ul>
  )
}
