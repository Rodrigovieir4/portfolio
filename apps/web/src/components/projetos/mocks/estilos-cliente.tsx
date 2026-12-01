"use client"
/* eslint-disable better-tailwindcss/no-restricted-classes,
   no-restricted-syntax,
   max-lines-per-function -- prévia temporária dos estilos de /projetos
   (01/12); o escolhido entra limpo e o resto sai */

import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsEstilo, hrefProjeto, n2 } from "./tipos"

const CONTEINER = "mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40"

/** Quanto do bloco já passou pela tela, de 0 a 1 (a área do ScrollArea). */
function useProgresso(ref: RefObject<HTMLElement | null>) {
  const [progresso, setProgresso] = useState(0)
  useEffect(() => {
    const alvo = areaDeRolagem() ?? window
    const medir = () => {
      const el = ref.current
      if (!el) return
      const caixa = el.getBoundingClientRect()
      const curso = Math.max(caixa.height - innerHeight, 1)
      setProgresso(Math.min(Math.max(-caixa.top / curso, 0), 1))
    }
    medir()
    alvo.addEventListener("scroll", medir, { passive: true })
    addEventListener("resize", medir)
    return () => {
      alvo.removeEventListener("scroll", medir)
      removeEventListener("resize", medir)
    }
  }, [ref])
  return progresso
}

/* 1. Seletor: lista de nomes à esquerda e um painel grande à direita, preso
   na tela, que troca de projeto no hover (mestre e detalhe). */
export function Seletor({ cabecalho, projetos }: PropsEstilo) {
  const [ativo, setAtivo] = useState(0)
  const p = projetos[ativo]!
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <ol className="lg:col-span-5">
          {projetos.map((item, i) => (
            <li key={item.slug}>
              <Link
                href={hrefProjeto(item.slug)}
                onFocus={() => setAtivo(i)}
                onPointerEnter={() => setAtivo(i)}
                className={cn(
                  "flex items-baseline gap-5 border-l-2 py-4 pl-5 transition-all duration-300",
                  i === ativo
                    ? "border-vinho-claro pl-8"
                    : "border-border text-muted-foreground",
                )}
              >
                <span className="font-mono text-xs">{n2(i)}</span>
                <span className="text-3xl font-semibold tracking-tight md:text-4xl">
                  {item.nome}
                </span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="lg:col-span-7">
          <div className="sticky top-28 overflow-hidden rounded-2xl border border-border bg-card">
            <div className="relative aspect-video">
              {projetos.map((item, i) => (
                <Image
                  key={item.slug}
                  src={item.fotos[0]!}
                  alt=""
                  fill
                  sizes="55vw"
                  className={cn(
                    "object-cover object-top transition-[opacity,scale] duration-700",
                    i === ativo
                      ? "scale-100 opacity-100"
                      : "scale-105 opacity-0",
                  )}
                />
              ))}
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-3">
              <p className="text-pretty text-muted-foreground md:col-span-2">
                {p.resumo}
              </p>
              <div className="font-mono text-xs text-muted-foreground">
                {p.engajamento}
                <br />
                {p.status} · {p.casos} casos
              </div>
              {p.metricas.slice(0, 3).map((m) => (
                <div key={m.rotulo}>
                  <span className="block font-numeros text-4xl">{m.valor}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {m.rotulo}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* 5. Trilho: a rolagem para baixo empurra uma faixa de painéis para o lado,
   com a seção presa na tela enquanto a faixa passa. */
export function Trilho({ cabecalho, projetos }: PropsEstilo) {
  const bloco = useRef<HTMLDivElement>(null)
  const progresso = useProgresso(bloco)
  return (
    <>
      <div className={cn(CONTEINER, "pb-0")}>{cabecalho}</div>
      <div ref={bloco} style={{ height: `${projetos.length * 70}vh` }}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div
            className="flex gap-8 px-4 lg:px-8"
            style={{
              transform: `translateX(calc(${-progresso} * (100% - 100vw)))`,
            }}
          >
            {projetos.map((p, i) => (
              <Link
                key={p.slug}
                href={hrefProjeto(p.slug)}
                className="group relative w-[85vw] shrink-0 overflow-hidden rounded-2xl border border-border bg-card md:w-[46rem]"
              >
                <span className="relative block aspect-video">
                  <Image
                    src={p.fotos[0]!}
                    alt=""
                    fill
                    sizes="46rem"
                    className="object-cover object-top"
                  />
                </span>
                <span className="flex items-end justify-between gap-6 p-6">
                  <span>
                    <span className="font-mono text-xs text-vinho-claro">
                      {n2(i)} / {String(projetos.length).padStart(2, "0")}
                    </span>
                    <span className="block text-4xl font-semibold tracking-tight">
                      {p.nome}
                    </span>
                  </span>
                  {p.metricas[0] ? (
                    <span className="text-right">
                      <span className="block font-numeros text-4xl">
                        {p.metricas[0].valor}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {p.metricas[0].rotulo}
                      </span>
                    </span>
                  ) : null}
                </span>
              </Link>
            ))}
          </div>
          <div className="absolute right-8 bottom-10 left-8 h-px bg-border">
            <div
              className="h-px bg-vinho-claro"
              style={{ width: `${progresso * 100}%` }}
            />
          </div>
        </div>
      </div>
    </>
  )
}

/* 6. Dividida: metade esquerda presa com a foto, que troca conforme o texto
   de cada projeto passa pela metade direita. */
export function Dividida({ cabecalho, projetos }: PropsEstilo) {
  const [ativo, setAtivo] = useState(0)
  const blocos = useRef<(HTMLElement | null)[]>([])
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting)
            setAtivo(Number((e.target as HTMLElement).dataset.i))
        }
      },
      { root: areaDeRolagem(), rootMargin: "-45% 0px -45% 0px" },
    )
    for (const b of blocos.current) if (b) observador.observe(b)
    return () => observador.disconnect()
  }, [])
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <div className="mt-16 grid gap-10 lg:grid-cols-2">
        <div className="hidden lg:block">
          <div className="sticky top-0 flex h-screen items-center">
            <div className="w-full overflow-hidden rounded-2xl border border-border">
              <div className="relative aspect-video">
                {projetos.map((p, i) => (
                  <Image
                    key={p.slug}
                    src={p.fotos[0]!}
                    alt=""
                    fill
                    sizes="45vw"
                    className={cn(
                      "object-cover object-top transition-[opacity,clip-path] duration-700",
                      i === ativo
                        ? "opacity-100 [clip-path:inset(0_0_0_0)]"
                        : "opacity-0 [clip-path:inset(0_0_100%_0)]",
                    )}
                  />
                ))}
                <span className="absolute bottom-4 left-4 rounded-full bg-background/80 px-3 py-1 font-mono text-xs backdrop-blur">
                  {n2(ativo)} / {String(projetos.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div>
          {projetos.map((p, i) => (
            <section
              key={p.slug}
              ref={(el) => {
                blocos.current[i] = el
              }}
              data-i={i}
              className={cn(
                "flex min-h-[80vh] flex-col justify-center gap-5 transition-opacity duration-500",
                i === ativo ? "opacity-100" : "opacity-30",
              )}
            >
              <span className="font-mono text-xs text-vinho-claro">
                {n2(i)} · {p.engajamento}
              </span>
              <Link
                href={hrefProjeto(p.slug)}
                className="text-5xl font-semibold tracking-tight hover:text-vinho-claro md:text-7xl"
              >
                {p.nome}
              </Link>
              <p className="text-lg text-pretty text-muted-foreground">
                {p.resumo}
              </p>
              <div className="relative aspect-video overflow-hidden rounded-xl border border-border lg:hidden">
                <Image
                  src={p.fotos[0]!}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-cover object-top"
                />
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {p.stack.slice(0, 5).join(" · ")}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}

/* 7. Leque: os projetos como cartas abertas em leque; a escolhida sobe e
   a ficha dela aparece embaixo. */
export function Leque({ cabecalho, projetos }: PropsEstilo) {
  const [ativo, setAtivo] = useState(0)
  const p = projetos[ativo]!
  const meio = (projetos.length - 1) / 2
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <div className="relative mt-20 flex h-[26rem] items-end justify-center">
        {projetos.map((item, i) => {
          const d = i - meio
          const escolhida = i === ativo
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setAtivo(i)}
              onPointerEnter={() => setAtivo(i)}
              aria-label={item.nome}
              className="absolute bottom-0 w-56 origin-bottom overflow-hidden rounded-2xl border border-border bg-card shadow-lift transition-transform duration-500 ease-out-expo md:w-64"
              style={{
                transform: `translateX(${d * 7.5}rem) rotate(${d * 6}deg) translateY(${escolhida ? -3 : Math.abs(d) * 0.6}rem)`,
                zIndex: escolhida ? 20 : 10 - Math.abs(Math.round(d)),
              }}
            >
              <span className="relative block aspect-[3/4]">
                <Image
                  src={item.fotos[0]!}
                  alt=""
                  fill
                  sizes="16rem"
                  className="object-cover object-top"
                />
                <span className="absolute inset-0 bg-linear-to-t from-background via-background/40 to-transparent" />
                <span className="absolute bottom-4 left-4 text-left">
                  <span className="block font-mono text-[11px] text-vinho-claro">
                    {n2(i)}
                  </span>
                  <span className="text-xl font-semibold">{item.nome}</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <div className="mx-auto mt-14 grid max-w-4xl gap-8 border-t border-border pt-8 md:grid-cols-3">
        <div className="md:col-span-2">
          <p className="text-4xl font-semibold tracking-tight">{p.nome}</p>
          <p className="mt-3 text-pretty text-muted-foreground">{p.resumo}</p>
        </div>
        <div className="flex flex-col justify-between gap-4">
          {p.metricas[0] ? (
            <p>
              <span className="block font-numeros text-5xl">
                {p.metricas[0].valor}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {p.metricas[0].rotulo}
              </span>
            </p>
          ) : null}
          <Link
            href={hrefProjeto(p.slug)}
            className="font-mono text-sm underline underline-offset-4"
          >
            abrir {p.slug} →
          </Link>
        </div>
      </div>
    </div>
  )
}
