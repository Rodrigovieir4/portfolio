"use client"

import { useState } from "react"

import { BannerProjeto } from "@/components/projetos/banner-projeto"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import {
  type CasoMock,
  type PropsMock,
  type RotulosMock,
  Cabecalho,
  linkDoCaso,
} from "./partes"

/*
 * Mock 4, "índice": a lista da página de projetos aplicada aos casos.
 * Títulos grandes numerados à esquerda; à direita, uma prévia que fica parada
 * na rolagem e troca com o mouse: a arte do projeto do caso (a mesma de
 * /projetos, com o vídeo no hover), os números e o resumo. No celular, sem
 * prévia: o resumo desce para baixo de cada título.
 */

function Previa({
  ativo,
  casos,
  rotulos,
}: {
  ativo: CasoMock
  casos: CasoMock[]
  rotulos: RotulosMock
}) {
  const artes = [...new Map(casos.map((c) => [c.projetoSlug, c])).values()]
  return (
    <aside className="hidden flex-col gap-6 self-start lg:sticky lg:top-28 lg:flex">
      <div className="relative aspect-video">
        {artes.map((c) => (
          <span
            key={c.projetoSlug}
            className={cn(
              "absolute inset-0 transition-opacity duration-500",
              c.projetoSlug === ativo.projetoSlug ? "opacity-100" : "opacity-0",
            )}
          >
            <BannerProjeto
              capa={c.capa}
              emBreve={rotulos.emBreve}
              sizes="420px"
            />
          </span>
        ))}
      </div>
      <p className="font-mono text-xs text-vinho-claro">{ativo.projeto}</p>
      <div className="grid grid-cols-2 gap-4 border-t border-border pt-4">
        {ativo.metricas.slice(0, 2).map((m) => (
          <span key={m.rotulo}>
            <span className="block font-numeros text-5xl leading-none">
              {m.valor}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {m.rotulo}
            </span>
          </span>
        ))}
      </div>
      <p className="text-pretty text-muted-foreground">{ativo.resumo}</p>
      <Link
        href={linkDoCaso(ativo.slug)}
        className="w-fit font-mono text-xs text-vinho-claro"
      >
        {rotulos.ler} →
      </Link>
    </aside>
  )
}

function Linha({
  aceso,
  acender,
  caso,
  indice,
}: {
  aceso: boolean
  acender: () => void
  caso: CasoMock
  indice: number
}) {
  return (
    <li className="border-b border-border">
      <Link
        href={linkDoCaso(caso.slug)}
        onPointerEnter={acender}
        onFocus={acender}
        className="flex gap-6 py-6 outline-none"
      >
        <span className="w-8 shrink-0 pt-2 font-mono text-sm text-vinho-claro">
          {String(indice + 1).padStart(2, "0")}
        </span>
        <span className="flex flex-col gap-2">
          <span
            className={cn(
              "text-3xl font-semibold tracking-tight text-balance transition-colors md:text-4xl",
              aceso && "lg:text-vinho-claro",
            )}
          >
            {caso.titulo}
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {caso.projeto} · {caso.data}
          </span>
          <span className="text-pretty text-muted-foreground lg:hidden">
            {caso.resumo}
          </span>
        </span>
      </Link>
    </li>
  )
}

export function MockIndice({ casos, rotulos }: PropsMock) {
  const [ativo, setAtivo] = useState(0)
  const atual = casos[ativo] ?? casos[0]
  return (
    <>
      <Cabecalho comando="ls -t casos/" rotulos={rotulos} />
      <div className="mt-16 grid gap-16 lg:grid-cols-[1fr_26rem]">
        <ol className="border-t border-border">
          {casos.map((caso, i) => (
            <Linha
              key={caso.slug}
              aceso={i === ativo}
              acender={() => setAtivo(i)}
              caso={caso}
              indice={i}
            />
          ))}
        </ol>
        {atual ? (
          <Previa ativo={atual} casos={casos} rotulos={rotulos} />
        ) : null}
      </div>
    </>
  )
}
