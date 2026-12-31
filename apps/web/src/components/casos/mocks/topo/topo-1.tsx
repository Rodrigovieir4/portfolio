"use client"

import { type ReactNode } from "react"

import { Comando } from "@/components/inicio/comando"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"
import {
  comprimento,
  Data,
  LinkDoProjeto,
  LinkPost,
  ListaStack,
  pastaCasos,
  posicao,
  SetaVoltar,
} from "./comum"

/*
 * Topo 1, "ficha": a mesma composição da página de projeto. O ❯ de volta
 * e o `cd casos/…`, o título e o resumo à esquerda; à direita, a ficha em
 * linhas finas com o laser na ponta do fio de cima: data, posição, o
 * estado do projeto (vira link para o site quando está no ar), projeto e
 * stack. Abre em cascata.
 */

const TITULO = {
  curto: "lg:text-7xl",
  longo: "lg:text-5xl",
  medio: "lg:text-7xl",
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

/** O estado do projeto: ponto pulsando se está no ar; link se tem site. */
function Estado({ caso, rotulos }: Omit<PropsMock, "idioma">) {
  const { aoVivo, site, status } = caso.projeto
  const conteudo = (
    <>
      {aoVivo ? (
        <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro motion-reduce:animate-none" />
      ) : null}
      {status}
    </>
  )
  const classe = cn("flex items-center gap-2", aoVivo && "text-vinho-claro")
  if (!aoVivo || !site) return <span className={classe}>{conteudo}</span>
  return (
    <a
      href={site}
      target="_blank"
      rel="noreferrer"
      aria-label={`${rotulos.verNoAr} ↗`}
      className={cn(classe, "transition-colors hover:text-foreground")}
    >
      {conteudo}
    </a>
  )
}

function Ficha(props: PropsMock) {
  const { caso, rotulos } = props
  return (
    <div className="relative border-t border-border">
      <span
        aria-hidden
        className="absolute -top-px right-0 h-px w-10 bg-vinho-claro luz-vinho-fraca"
      />
      <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border py-3 font-mono text-xs text-muted-foreground uppercase">
        <span className="tabular-nums">
          <Data caso={caso} />
          <span className="text-vinho-claro"> · </span>
          {posicao(caso)}
        </span>
        <Estado caso={caso} rotulos={rotulos} />
      </p>
      <dl>
        <Linha rotulo={rotulos.projeto}>
          <LinkDoProjeto caso={caso} />
        </Linha>
        <Linha rotulo={rotulos.stack}>
          <ListaStack caso={caso} />
        </Linha>
      </dl>
      <LinkPost
        {...props}
        className="block py-3 font-mono text-xs text-muted-foreground uppercase"
      />
    </div>
  )
}

export function Topo1(props: PropsMock) {
  const { caso, idioma, rotulos } = props
  return (
    <header className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
      <div className="flex flex-col gap-5 lg:col-span-8">
        <div className="flex flex-col gap-4">
          <Surgir className="flex items-baseline gap-2">
            <SetaVoltar rotulos={rotulos} />
            <Comando semSeta texto={`cd ${pastaCasos(idioma)}/${caso.slug}`} />
          </Surgir>
          <Surgir atraso={0.08}>
            <h1
              className={cn(
                "text-5xl font-semibold tracking-tight text-balance md:text-7xl",
                TITULO[comprimento(caso.titulo)],
              )}
            >
              {caso.titulo}
            </h1>
          </Surgir>
        </div>
        <Surgir atraso={0.18}>
          <p className="max-w-2xl text-lg leading-snug text-pretty text-muted-foreground xl:text-xl">
            {caso.resumo}
          </p>
        </Surgir>
      </div>
      <Surgir atraso={0.3} className="lg:col-span-4 lg:self-end">
        <Ficha {...props} />
      </Surgir>
    </header>
  )
}
