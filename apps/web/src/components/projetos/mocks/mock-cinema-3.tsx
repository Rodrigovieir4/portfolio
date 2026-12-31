"use client"

import { type ReactNode } from "react"

import { Comando } from "@/components/inicio/comando"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { Destaques } from "./mock-cinema"
import {
  type PropsMock,
  Acoes,
  Casos,
  Numero,
  Proximo,
  ROTULO,
  Surgir,
  Voltar,
} from "./partes"

/*
 * Mock 3, "ficha", derivado do cinema (mock 1) para o Rodrigo escolher
 * inteiro ou misturar partes (30/12). Mesma linha: "minimalismo, mas tudo
 * bem trabalhado". O que muda em relação ao 1:
 * - Topo: dividido. À esquerda o nome, o resumo e as ações; à direita uma
 *   ficha técnica em linhas com fio (status, período, mercados, papel,
 *   cliente e a stack), presa ao pé da coluna do nome.
 * - Stack: sem a faixa que rola; ela mora na ficha.
 * - História: uma coluna só, centrada, composta como artigo.
 * - Números: uma faixa suíça, células separadas por fios, de ponta a ponta.
 * Mídia, destaques, casos e próximo ficam iguais ao cinema.
 */

type Props = Omit<PropsMock, "idioma">

/**
 * O fio de cima de um bloco, com um trecho de laser vinho na ponta. Na
 * ficha ele fica à direita, em cima do status (31/12).
 */
function FioLaser({ direita = false }: { direita?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -top-px h-px w-10 bg-vinho-claro luz-vinho-fraca",
        direita ? "right-0" : "left-0",
      )}
    />
  )
}

/** O status: ponto pulsando se está no ar, ou só o texto. */
function Status({ projeto }: Pick<Props, "projeto">) {
  return (
    <>
      {projeto.aoVivo ? (
        <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro" />
      ) : null}
      {projeto.status}
    </>
  )
}

/**
 * Período e mercados à esquerda; o status à direita (pedido, 31/12: antes
 * era o contrário). No ar e com endereço, o status é um botão para o site
 * (pedido, 31/12): pílula vinho translúcida, a seta avança no hover.
 */
function LinhaEstado({ projeto, rotulos }: Props) {
  const site = projeto.aoVivo ? projeto.links.demo : undefined
  return (
    <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border py-3 font-mono text-xs text-muted-foreground uppercase">
      <span>
        {projeto.periodo}
        <span className="text-vinho-claro"> · </span>
        {projeto.mercados.join(" · ")}
      </span>
      {site ? (
        <a
          href={site}
          target="_blank"
          rel="noreferrer"
          aria-label={`${rotulos.verNoAr} ↗`}
          className="group/noar -my-1 flex items-center gap-2 rounded-full bg-vinho/15 px-2.5 py-1 text-vinho-claro transition-colors duration-300 hover:bg-vinho/35 hover:text-foreground focus-visible:bg-vinho/35"
        >
          <Status projeto={projeto} />
          <span
            aria-hidden
            className="transition-transform duration-300 ease-out-expo group-hover/noar:translate-x-0.5 group-hover/noar:-translate-y-0.5"
          >
            ↗
          </span>
        </a>
      ) : (
        <span
          className={cn(
            "flex items-center gap-2",
            projeto.aoVivo && "text-vinho-claro",
          )}
        >
          <Status projeto={projeto} />
        </span>
      )}
    </p>
  )
}

/** Uma linha da ficha: o rótulo em mono numa coluna fixa e o valor. */
function Linha({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-border py-3">
      <dt className={ROTULO}>{rotulo}</dt>
      <dd className="text-sm text-pretty text-foreground/85">{children}</dd>
    </div>
  )
}

/**
 * A ficha técnica do topo: linhas finas, valores sem enfeite. A stack corre
 * em linha, quebrando onde precisar (31/12: em duas colunas ela esticava a
 * ficha e o topo não cabia com a mídia na primeira tela).
 */
export function FichaTecnica({
  children,
  className,
  projeto,
  rotulos,
}: Props & { children?: ReactNode; className?: string }) {
  return (
    <div className={cn("relative border-t border-border", className)}>
      <FioLaser direita />
      <LinhaEstado projeto={projeto} rotulos={rotulos} />
      <dl>
        <Linha rotulo={rotulos.papel}>{projeto.papel}</Linha>
        <Linha rotulo={rotulos.cliente}>{projeto.cliente}</Linha>
        <Linha rotulo={rotulos.stack}>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
            {projeto.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Linha>
      </dl>
      {children}
    </div>
  )
}

/** Nome grande à esquerda; a ficha técnica à direita, no pé da coluna. */
function Topo({ projeto, rotulos }: Props) {
  return (
    <header className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
      <div className="flex flex-col gap-10 lg:col-span-8">
        <Voltar rotulos={rotulos} />
        <div className="flex flex-col gap-5">
          <Comando texto={`cd projetos/${projeto.slug}`} />
          <h1 className="text-6xl font-semibold tracking-tighter text-balance md:text-8xl lg:text-9xl">
            {projeto.nome}
          </h1>
        </div>
        <p className="max-w-2xl text-xl leading-snug text-pretty text-muted-foreground md:text-2xl">
          {projeto.resumo}
        </p>
        <Acoes projeto={projeto} rotulos={rotulos} />
      </div>
      <FichaTecnica
        className="lg:col-span-4 lg:self-end"
        projeto={projeto}
        rotulos={rotulos}
      />
    </header>
  )
}

/** A descrição como artigo: uma coluna centrada, a abertura maior. */
function Historia({ projeto }: Pick<Props, "projeto">) {
  return (
    <article className="mx-auto flex w-full max-w-2xl flex-col gap-7">
      {projeto.descricao.map((paragrafo, i) => (
        <Surgir key={paragrafo}>
          {i === 0 ? (
            <p className="relative text-2xl leading-8.5 tracking-tight text-pretty md:text-3xl md:leading-10.5">
              {/* O prompt do site pendurado na margem, abrindo o texto. */}
              <span
                aria-hidden
                className="absolute top-0 right-full mr-5 hidden font-mono text-vinho-claro md:block"
              >
                ❯
              </span>
              {paragrafo}
            </p>
          ) : (
            <p className="text-lg leading-8 text-pretty text-muted-foreground md:text-xl md:leading-8.5">
              {paragrafo}
            </p>
          )}
        </Surgir>
      ))}
    </article>
  )
}

/** Colunas da faixa no desktop, pelo número de métricas (até 4). */
const COLUNAS = [
  "",
  "md:grid-cols-1",
  "md:grid-cols-2",
  "md:grid-cols-3",
  "md:grid-cols-4",
]

/**
 * Os fios de cada célula. No celular a grade é 2 × 2: fio à esquerda na
 * segunda coluna e em cima da segunda linha; a última sozinha ocupa a
 * linha toda. No desktop é uma linha só, com fio à esquerda a partir da 2ª.
 */
function fios(i: number, total: number) {
  return cn(
    i % 2 === 1 && "border-l",
    i >= 2 && "border-t md:border-t-0",
    i > 0 && "md:border-l",
    i === total - 1 && total % 2 === 1 && "col-span-2 md:col-span-1",
    // Sem fio à esquerda, o número encosta na margem da página.
    i % 2 === 0 && "pl-0",
    i === 0 ? "md:pl-0 lg:pl-8" : "md:pl-8",
    // Um número só: ele e o rótulo lado a lado, para a faixa não ficar oca.
    total === 1 && "md:flex-row-reverse md:items-end md:justify-end md:gap-10",
  )
}

/**
 * Uma célula da faixa: o número em Anton e o rótulo em mono embaixo. A
 * célula fica parada (os fios não se mexem); só o conteúdo sobe ao entrar.
 * O fio de cima acende em laser no hover, como no Próximo.
 */
function Celula({
  atraso,
  classe,
  metrica,
}: {
  atraso: number
  classe: string
  metrica: { rotulo: string; valor: string }
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col-reverse justify-end gap-4 border-border px-5 py-8 before:absolute before:inset-x-0 before:-top-px before:h-px before:origin-left before:scale-x-0 before:bg-vinho-claro before:luz-vinho-fraca before:transition-transform before:duration-700 before:ease-out-expo hover:before:scale-x-100 md:px-8 md:py-10",
        classe,
      )}
    >
      <dt className="max-w-56 font-mono text-xs leading-relaxed text-pretty text-muted-foreground">
        <Surgir atraso={atraso + 0.1}>{metrica.rotulo}</Surgir>
      </dt>
      <dd className="font-numeros text-6xl leading-none md:text-7xl lg:text-8xl">
        <Surgir atraso={atraso}>
          <Numero valor={metrica.valor} />
        </Surgir>
      </dd>
    </div>
  )
}

/** Os números numa faixa suíça: fio em cima, embaixo e entre as células. */
function Numeros({ projeto, rotulos }: Props) {
  const { metricas } = projeto
  if (metricas.length === 0) return null
  const total = Math.min(metricas.length, 4)
  return (
    <section className="relative grid border-y border-border lg:grid-cols-12 lg:gap-x-12">
      <FioLaser />
      <h2 className={cn(ROTULO, "py-8 md:py-10 lg:col-span-3")}>
        {rotulos.numeros}
      </h2>
      <dl
        className={cn(
          "grid border-t border-border lg:col-span-9 lg:border-t-0 lg:border-l",
          total === 1 ? "grid-cols-1" : "grid-cols-2",
          COLUNAS[total],
        )}
      >
        {metricas.slice(0, 4).map((m, i) => (
          <Celula
            key={m.rotulo}
            atraso={i * 0.08}
            classe={fios(i, total)}
            metrica={m}
          />
        ))}
      </dl>
    </section>
  )
}

export function MockCinema3({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <Surgir>
        <MidiaProjeto
          capa={projeto.capa}
          fotos={projeto.fotos}
          idioma={idioma}
          nome={projeto.nome}
          rotulos={rotulos.midia}
          video={projeto.video}
        />
      </Surgir>
      <Historia projeto={projeto} />
      <Destaques projeto={projeto} rotulos={rotulos} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos discreto projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
