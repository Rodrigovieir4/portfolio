"use client"

import { gsap } from "gsap"
import Image from "next/image"
import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

import type { CasoGaleria } from "./galeria-casos"
import type { Mock } from "./galeria-mocks"

import { doisDigitos } from "./galeria-casos"
import { modulo, naVolta, semMovimento } from "./use-faixa"

/**
 * As cinco vistas de teste da galeria de casos (galeria-mocks.tsx). Todas
 * recebem o caso ativo e o clique; o resto (passagem sozinha, rolagem presa,
 * setas, teclado e detalhe) é igual para todas.
 */
interface Vista {
  casos: CasoGaleria[]
  m: Mock
  rotuloLer: string
}

const numero = (indice: number, total: number) =>
  `${doisDigitos(indice + 1)} / ${doisDigitos(total)}`

/** Os casos em volta do ativo, do -n ao +n, dando a volta. */
function emVolta({
  ativo,
  raio,
  total,
}: {
  ativo: number
  raio: number
  total: number
}) {
  return Array.from({ length: raio * 2 + 1 }, (_, k) => {
    const desvio = k - raio
    return { desvio, indice: modulo(ativo + desvio, total) }
  })
}

function Tela({
  className,
  foto,
  sizes,
}: {
  className?: string
  foto: string
  sizes: string
}) {
  return (
    <Image
      src={foto}
      alt=""
      fill
      draggable={false}
      sizes={sizes}
      className={cn("object-cover object-top", className)}
    />
  )
}

/** Projeto, título e convite a ler, por cima do pé da tela. */
function Legenda({
  caso,
  grande,
  rotuloLer,
}: {
  caso: CasoGaleria
  grande?: boolean
  rotuloLer: string
}) {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-background via-background/70 to-transparent p-5 pt-24 text-left lg:p-8 lg:pt-32">
      <span className="font-mono text-xs tracking-widest text-vinho-claro uppercase">
        {caso.projeto}
      </span>
      <span
        className={cn(
          "font-semibold tracking-tight text-balance text-foreground",
          grande ? "text-3xl lg:text-5xl" : "text-xl lg:text-3xl",
        )}
      >
        {caso.titulo}
      </span>
      {grande ? (
        <span className="line-clamp-2 max-w-2xl text-sm text-pretty text-muted-foreground lg:text-base">
          {caso.resumo}
        </span>
      ) : null}
      <span className="font-mono text-xs text-foreground/70">
        {rotuloLer} →
      </span>
    </span>
  )
}

/**
 * 1. Fatias: um acordeão de telas lado a lado. O caso ativo abre largo, com
 * a legenda; os outros viram fatias finas em preto e branco, com o número e
 * o projeto na vertical. Trocar de caso estica uma e recolhe a outra.
 */
export function Fatias({ casos, m, rotuloLer }: Vista) {
  const total = casos.length
  return (
    <div className="mx-auto flex h-[70svh] max-h-160 max-w-7xl gap-2 px-4 lg:gap-3 lg:px-8">
      {emVolta({ ativo: m.ativo, raio: 3, total }).map(({ desvio, indice }) => {
        const caso = casos[indice]
        if (!caso) return null
        const ativo = desvio === 0
        return (
          <button
            key={caso.slug}
            type="button"
            data-ativo={ativo}
            aria-current={ativo ? "true" : undefined}
            aria-label={caso.titulo}
            onClick={() => m.clicar(indice)}
            className={cn(
              "group relative min-w-0 grow basis-0 overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-[flex-grow,box-shadow] duration-700 ease-out outline-none focus-visible:ring-2 focus-visible:ring-vinho-claro data-[ativo=true]:grow-12 data-[ativo=true]:ring-vinho-claro/60",
              Math.abs(desvio) > 1 && "max-lg:hidden",
            )}
          >
            <Tela
              foto={caso.foto}
              sizes="(min-width: 1024px) 60vw, 80vw"
              className="grayscale transition duration-700 group-hover:grayscale-0 group-data-[ativo=true]:grayscale-0"
            />
            <span className="absolute inset-0 bg-background/55 transition duration-700 group-hover:bg-background/30 group-data-[ativo=true]:bg-transparent" />
            <span className="absolute bottom-5 left-1/2 -translate-x-1/2 texto-vertical font-mono text-xs tracking-widest whitespace-nowrap text-foreground/80 uppercase transition-opacity duration-300 group-data-[ativo=true]:opacity-0">
              {doisDigitos(indice + 1)} · {caso.projeto}
            </span>
            {ativo ? (
              <>
                <span className="absolute top-4 left-4 rounded-full bg-background/75 px-3 py-1 font-mono text-xs tracking-widest text-foreground tabular-nums backdrop-blur-sm lg:top-6 lg:left-6">
                  {numero(indice, total)}
                </span>
                <span className="absolute inset-0 animate-in delay-300 duration-500 fill-mode-backwards fade-in">
                  <Legenda caso={caso} rotuloLer={rotuloLer} />
                </span>
              </>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}

/** Uma linha do índice: o número, o projeto e o título. */
function LinhaIndice({
  caso,
  desvio,
  indice,
  onClick,
}: {
  caso: CasoGaleria
  desvio: number
  indice: number
  onClick: () => void
}) {
  const longe = Math.abs(desvio)
  const ativo = desvio === 0
  return (
    <li
      className={cn(
        longe > 1 && "max-lg:hidden",
        longe === 1 && "opacity-60",
        longe === 2 && "opacity-30",
        longe === 3 && "opacity-15",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-current={ativo ? "true" : undefined}
        className="grid w-full grid-cols-[3rem_1fr] items-baseline gap-x-4 border-t border-border py-3 text-left outline-none focus-visible:text-vinho-claro"
      >
        <span
          className={cn(
            "font-mono text-xs tabular-nums",
            ativo ? "text-vinho-claro" : "text-muted-foreground",
          )}
        >
          {doisDigitos(indice + 1)}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            {caso.projeto}
          </span>
          <span
            className={cn(
              "font-semibold tracking-tight text-balance",
              ativo
                ? "text-2xl text-foreground lg:text-4xl"
                : "truncate text-lg text-muted-foreground",
            )}
          >
            {caso.titulo}
          </span>
        </span>
      </button>
    </li>
  )
}

/** A tela grande do índice: a nova entra como cortina sobre a anterior. */
function TelaIndice({ casos, m, rotuloLer }: Vista) {
  const caso = casos[m.ativo]
  const antes = casos[m.anterior]
  if (!caso) return null
  return (
    <button
      type="button"
      onClick={() => m.clicar(m.ativo)}
      aria-label={`${rotuloLer}: ${caso.titulo}`}
      className="group relative aspect-4/3 overflow-hidden rounded-2xl bg-card ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-vinho-claro lg:order-2 lg:col-span-7"
    >
      {antes ? (
        <Tela foto={antes.foto} sizes="(min-width: 1024px) 55vw, 92vw" />
      ) : null}
      <span key={m.ativo} className="absolute inset-0 revelar-cortina">
        <Tela
          foto={caso.foto}
          sizes="(min-width: 1024px) 55vw, 92vw"
          className="transition duration-500 group-hover:scale-[1.015]"
        />
      </span>
      <span className="absolute right-4 bottom-4 rounded-full bg-background/80 px-4 py-2 font-mono text-xs text-foreground backdrop-blur-sm">
        {rotuloLer} →
      </span>
    </button>
  )
}

/**
 * 2. Índice: os casos como uma lista tipográfica, no estilo dos índices de
 * estúdio; o ativo cresce e acende, e a tela dele aparece grande ao lado,
 * entrando como uma cortina.
 */
export function Indice(vista: Vista) {
  const { casos, m } = vista
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
      <TelaIndice {...vista} />
      <ol
        key={m.ativo}
        className={cn(
          "flex animate-in flex-col duration-500 fade-in lg:col-span-5",
          m.sentido > 0 ? "slide-in-from-bottom-3" : "slide-in-from-top-3",
        )}
      >
        {emVolta({ ativo: m.ativo, raio: 3, total: casos.length }).map(
          ({ desvio, indice }) => {
            const caso = casos[indice]
            return caso ? (
              <LinhaIndice
                key={desvio}
                caso={caso}
                desvio={desvio}
                indice={indice}
                onClick={() => m.clicar(indice)}
              />
            ) : null
          },
        )}
      </ol>
    </div>
  )
}

/** Desvio máximo para a tela andar por dentro da moldura. */
const PARALAXE = 1.5

/** Leva a posição contínua do trilho até o caso ativo, pelo caminho curto. */
function useTrilho({ ativo, total }: { ativo: number; total: number }) {
  const cartoesRef = useRef<(HTMLElement | null)[]>([])
  const posRef = useRef({ v: ativo })
  useEffect(() => {
    const pos = posRef.current
    const aplicar = () => {
      cartoesRef.current.forEach((cartao, indice) => {
        if (!cartao) return
        const no = cartao
        const d = naVolta(indice - pos.v, total)
        no.style.transform = `translate3d(${d * 106}%, 0, 0)`
        no.style.visibility = Math.abs(d) > 2.6 ? "hidden" : "visible"
        const tela = no.querySelector<HTMLElement>("[data-paralaxe]")
        const p = Math.max(-PARALAXE, Math.min(PARALAXE, d))
        if (tela) tela.style.transform = `translate3d(${p * -8}%, 0, 0)`
      })
    }
    const alvo = pos.v + naVolta(ativo - pos.v, total)
    if (semMovimento()) {
      pos.v = alvo
      aplicar()
      return
    }
    aplicar()
    const ida = gsap.to(pos, {
      duration: 1.1,
      ease: "expo.inOut",
      onUpdate: aplicar,
      v: alvo,
    })
    return () => {
      ida.kill()
    }
  }, [ativo, total])
  return cartoesRef
}

/**
 * 3. Trilho: telas largas, de cinema, numa fileira que corre de lado; a tela
 * anda mais devagar que a moldura (paralaxe), como numa janela.
 */
export function Trilho({ casos, m, rotuloLer }: Vista) {
  const total = casos.length
  const cartoesRef = useTrilho({ ativo: m.ativo, total })
  return (
    <div className="relative overflow-x-clip">
      <div className="relative h-[calc(var(--cartao)*0.625+5rem)] [--cartao:84vw] lg:[--cartao:54vw]">
        {casos.map((caso, indice) => {
          const ativo = indice === m.ativo
          return (
            <button
              key={caso.slug}
              ref={(no) => {
                cartoesRef.current[indice] = no
              }}
              type="button"
              data-ativo={ativo}
              aria-current={ativo ? "true" : undefined}
              aria-label={ativo ? `${rotuloLer}: ${caso.titulo}` : caso.titulo}
              tabIndex={ativo ? 0 : -1}
              onClick={() => m.clicar(indice)}
              className="group absolute top-0 left-1/2 -ml-[calc(var(--cartao)/2)] w-(--cartao) text-left will-change-transform outline-none"
            >
              <span className="relative block aspect-16/10 overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-shadow duration-500 group-focus-visible:ring-2 group-focus-visible:ring-vinho-claro group-data-[ativo=true]:ring-vinho-claro/60">
                <span data-paralaxe className="absolute inset-0 scale-125">
                  <Tela
                    foto={caso.foto}
                    sizes="(min-width: 1024px) 70vw, 100vw"
                  />
                </span>
                <span className="absolute inset-0 bg-background/50 transition duration-700 group-data-[ativo=true]:bg-transparent" />
              </span>
              <span className="mt-4 flex flex-col gap-1 opacity-40 transition-opacity duration-500 group-data-[ativo=true]:opacity-100 lg:flex-row lg:items-baseline lg:gap-4">
                <span className="font-mono text-xs text-vinho-claro tabular-nums">
                  {numero(indice, total)}
                </span>
                <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                  {caso.projeto}
                </span>
                <span className="truncate text-lg font-semibold tracking-tight text-foreground lg:text-xl">
                  {caso.titulo}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Centra a tira de miniaturas no caso ativo (cada uma 7rem + 0,75rem). */
function useTira(ativo: number) {
  const tiraRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const tira = tiraRef.current
    if (tira) tira.style.transform = `translateX(-${ativo * 7.75 + 3.5}rem)`
  }, [ativo])
  return tiraRef
}

/** A tira com todas as telas embaixo do destaque, centrada no caso ativo. */
function Tira({ casos, m }: Omit<Vista, "rotuloLer">) {
  const tiraRef = useTira(m.ativo)
  return (
    <div className="relative mt-5 h-20 overflow-hidden mask-x-from-80% mask-x-to-100%">
      <div
        ref={tiraRef}
        className="absolute top-0 left-1/2 flex gap-3 transition-transform duration-700 ease-out"
      >
        {casos.map((item, indice) => (
          <button
            key={item.slug}
            type="button"
            tabIndex={-1}
            aria-label={item.titulo}
            onClick={() => m.clicar(indice)}
            className={cn(
              "relative h-20 w-28 shrink-0 overflow-hidden rounded-lg ring-1 ring-border transition duration-500",
              indice === m.ativo
                ? "opacity-100 ring-2 ring-vinho-claro"
                : "opacity-35 hover:opacity-70",
            )}
          >
            <Tela foto={item.foto} sizes="7rem" />
          </button>
        ))}
      </div>
    </div>
  )
}

/**
 * 4. Destaque: um caso por vez, grande, como a capa de um app de streaming,
 * com o resumo por cima; embaixo, a tira com todas as telas, que corre até o
 * caso da vez.
 */
export function Destaque({ casos, m, rotuloLer }: Vista) {
  const total = casos.length
  const caso = casos[m.ativo]
  const antes = casos[m.anterior]
  if (!caso) return null
  return (
    <div className="mx-auto max-w-7xl px-4 lg:px-8">
      <button
        type="button"
        onClick={() => m.clicar(m.ativo)}
        aria-label={`${rotuloLer}: ${caso.titulo}`}
        className="group relative block h-[62svh] max-h-136 w-full overflow-hidden rounded-3xl bg-card ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-vinho-claro"
      >
        {antes ? (
          <Tela foto={antes.foto} sizes="(min-width: 1024px) 80rem, 100vw" />
        ) : null}
        <span
          key={m.ativo}
          className="absolute inset-0 animate-in duration-1000 ease-out fade-in zoom-in-105"
        >
          <Tela foto={caso.foto} sizes="(min-width: 1024px) 80rem, 100vw" />
        </span>
        <span className="absolute inset-0 bg-linear-to-r from-background/85 via-background/30 to-transparent" />
        <span className="absolute top-4 left-4 rounded-full bg-background/75 px-3 py-1 font-mono text-xs tracking-widest text-foreground tabular-nums backdrop-blur-sm lg:top-6 lg:left-6">
          {numero(m.ativo, total)}
        </span>
        <span
          key={`legenda-${m.ativo}`}
          className="absolute inset-0 animate-in delay-200 duration-700 fill-mode-backwards fade-in slide-in-from-bottom-4"
        >
          <Legenda caso={caso} grande rotuloLer={rotuloLer} />
        </span>
      </button>
      <Tira casos={casos} m={m} />
    </div>
  )
}

/** Atraso de entrada de cada bloco do mosaico, em escada. */
const ESCADA = ["delay-100", "delay-150", "delay-200", "delay-300"]

/**
 * 5. Mosaico: um bento. O caso ativo ocupa o bloco grande, com a legenda; os
 * quatro seguintes, os blocos menores. Trocar de caso remonta o mosaico em
 * escada, e clicar num bloco pequeno traz ele para o grande.
 */
export function Mosaico({ casos, m, rotuloLer }: Vista) {
  const total = casos.length
  const caso = casos[m.ativo]
  if (!caso) return null
  return (
    <div
      key={m.ativo}
      className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 lg:h-152 lg:grid-cols-4 lg:grid-rows-2 lg:px-8"
    >
      <button
        type="button"
        onClick={() => m.clicar(m.ativo)}
        aria-label={`${rotuloLer}: ${caso.titulo}`}
        aria-current="true"
        className="group relative col-span-2 aspect-4/5 animate-in overflow-hidden rounded-3xl bg-card ring-1 ring-vinho-claro/60 duration-700 outline-none zoom-in-95 fade-in focus-visible:ring-2 focus-visible:ring-vinho-claro lg:row-span-2 lg:aspect-auto"
      >
        <Tela
          foto={caso.foto}
          sizes="(min-width: 1024px) 40rem, 100vw"
          className="transition duration-500 group-hover:scale-[1.015]"
        />
        <span className="absolute top-4 left-4 rounded-full bg-background/75 px-3 py-1 font-mono text-xs tracking-widest text-foreground tabular-nums backdrop-blur-sm lg:top-6 lg:left-6">
          {numero(m.ativo, total)}
        </span>
        <Legenda caso={caso} rotuloLer={rotuloLer} />
      </button>
      {[1, 2, 3, 4].map((passo, k) => {
        const indice = modulo(m.ativo + passo, total)
        const item = casos[indice]
        if (!item) return null
        return (
          <button
            key={item.slug}
            type="button"
            onClick={() => m.clicar(indice)}
            aria-label={item.titulo}
            className={cn(
              "group relative aspect-square animate-in overflow-hidden rounded-2xl bg-card ring-1 ring-border duration-500 fill-mode-backwards outline-none fade-in slide-in-from-bottom-4 focus-visible:ring-2 focus-visible:ring-vinho-claro lg:aspect-auto",
              ESCADA[k],
            )}
          >
            <Tela
              foto={item.foto}
              sizes="(min-width: 1024px) 20rem, 50vw"
              className="transition duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-background via-background/70 to-transparent p-4 pt-12 text-left">
              <span className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                {doisDigitos(indice + 1)} · {item.projeto}
              </span>
              <span className="line-clamp-2 text-sm font-semibold tracking-tight text-foreground">
                {item.titulo}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
