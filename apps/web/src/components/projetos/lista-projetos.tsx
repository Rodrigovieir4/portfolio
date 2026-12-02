"use client"

import { useEffect, useRef, useState } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { BannerProjeto } from "./banner-projeto"

export interface ItemProjeto {
  capa?: string
  casos: string
  metricas: { rotulo: string; valor: string }[]
  nome: string
  /** Quantos casos o projeto tem: um tracinho por caso, à direita da linha. */
  nCasos: number
  resumo: string
  slug: string
  video?: string
}

interface Rotulos {
  emBreve: string
  ver: string
}

/** O que a linha aberta mostra: banner, resumo, números e o link. */
function Detalhe({ item, rotulos }: { item: ItemProjeto; rotulos: Rotulos }) {
  return (
    <span className="grid gap-6 pb-8 md:grid-cols-12 md:gap-10 md:pl-16">
      <span className="md:col-span-5">
        <BannerProjeto
          capa={item.capa}
          emBreve={rotulos.emBreve}
          sizes="(min-width: 768px) 40vw, 100vw"
          video={item.video}
        />
      </span>
      <span className="flex flex-col gap-5 md:col-span-7 md:py-1">
        <span className="text-pretty text-muted-foreground">{item.resumo}</span>
        <span className="grid max-w-md grid-cols-2 gap-4 border-t border-border pt-4">
          {item.metricas.slice(0, 2).map((m) => (
            <span key={m.rotulo}>
              <span className="block font-numeros text-4xl">{m.valor}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </span>
            </span>
          ))}
        </span>
        <span className="mt-auto flex items-center justify-end font-mono text-xs">
          <span className="text-vinho-claro">{rotulos.ver} →</span>
        </span>
      </span>
    </span>
  )
}

/**
 * Número e nome alinhados no centro e, na ponta direita, o papel dele e onde o
 * projeto está (status, mercados e ano). No celular, o papel sai e o resto
 * desce para baixo do nome. A stack completa fica na página do projeto.
 */
function Titulo({
  aberta,
  indice,
  item,
}: {
  aberta: boolean
  indice: number
  item: ItemProjeto
}) {
  return (
    <span className="flex flex-wrap items-center gap-x-6 gap-y-1 py-6">
      <span className="w-10 shrink-0 font-mono text-sm text-vinho-claro">
        {String(indice + 1).padStart(2, "0")}
      </span>
      <span
        className={cn(
          "text-4xl font-semibold tracking-tight transition-colors md:text-6xl",
          aberta && "text-vinho-claro",
        )}
      >
        {item.nome}
      </span>
      {/* À direita: quantos casos o projeto tem, com um tracinho por caso
          (escolha do Rodrigo entre 9 opções, 02/12). */}
      <span className="flex w-full flex-col gap-1.5 pl-16 font-mono text-xs md:ml-auto md:w-auto md:items-end md:pl-0">
        <span className="text-foreground">{item.casos} →</span>
        {item.nCasos > 0 ? (
          <span aria-hidden className="flex gap-1">
            {Array.from({ length: item.nCasos }, (_, i) => (
              <span key={i} className="h-1 w-3.5 rounded-full bg-vinho-claro" />
            ))}
          </span>
        ) : null}
      </span>
    </span>
  )
}

/** Uma linha: número e nome alinhados; aberta, mostra o detalhe embaixo. */
function Linha({
  aberta,
  abrir,
  indice,
  item,
  rotulos,
}: {
  aberta: boolean
  abrir: () => void
  indice: number
  item: ItemProjeto
  rotulos: Rotulos
}) {
  return (
    <Link
      href={{ params: { slug: item.slug }, pathname: "/projetos/[slug]" }}
      aria-expanded={aberta}
      onFocus={(e) => {
        // Só o foco do teclado abre; o do toque deixaria o clique navegar.
        if (e.currentTarget.matches(":focus-visible")) abrir()
      }}
      onClick={(e) => {
        // No toque, o primeiro toque só abre a linha.
        if (aberta) return
        e.preventDefault()
        abrir()
      }}
      className="block outline-none focus-visible:bg-card"
    >
      <Titulo aberta={aberta} indice={indice} item={item} />
      <span
        className={cn(
          "grid transition-all duration-500 ease-out-expo",
          aberta ? "linhas-abertas" : "linhas-fechadas",
        )}
      >
        <span className="overflow-hidden">
          <Detalhe item={item} rotulos={rotulos} />
        </span>
      </span>
    </Link>
  )
}

/**
 * Lista de projetos em acordeão (escolhida pelo Rodrigo em 01/12): uma linha
 * por projeto, a primeira já aberta, com a arte do projeto; com o mouse na
 * arte, roda o vídeo. Com o mouse, a linha abre quando ele para nela; no
 * toque, o primeiro toque abre e o segundo leva à página do projeto.
 */
export function ListaProjetos({
  itens,
  rotulos,
}: {
  itens: ItemProjeto[]
  rotulos: Rotulos
}) {
  const [aberto, setAberto] = useState(0)
  const espera = useRef(0)
  // Abre depois de o mouse parar um instante na linha, não no caminho.
  const agendar = (i: number) => {
    clearTimeout(espera.current)
    espera.current = window.setTimeout(() => {
      setAberto(i)
    }, 120)
  }
  const cancelar = () => clearTimeout(espera.current)
  useEffect(() => () => clearTimeout(espera.current), [])

  return (
    <ol className="mt-16 border-t border-border" onPointerLeave={cancelar}>
      {itens.map((item, i) => (
        <li
          key={item.slug}
          className="border-b border-border"
          onPointerLeave={cancelar}
          onPointerMove={(e) => {
            // Só o mouse que se mexe abre a linha: a rolagem que passa a
            // linha por baixo do cursor parado não conta.
            if (e.pointerType !== "mouse" || (!e.movementX && !e.movementY)) {
              return
            }
            if (aberto === i) return
            agendar(i)
          }}
        >
          <Linha
            aberta={aberto === i}
            abrir={() => setAberto(i)}
            indice={i}
            item={item}
            rotulos={rotulos}
          />
        </li>
      ))}
    </ol>
  )
}
