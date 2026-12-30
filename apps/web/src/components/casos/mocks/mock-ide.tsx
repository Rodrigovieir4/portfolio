"use client"

import { ChevronRight, FileText } from "lucide-react"
import { useState } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import {
  type CasoMock,
  type PropsMock,
  type RotulosMock,
  Janela,
  linkDoCaso,
} from "./partes"

/*
 * Mock 5, "editor": os casos como arquivos num editor de código. À esquerda,
 * a árvore `casos/` com uma pasta por projeto; à direita, o caso aberto em
 * markdown, com números de linha: título, resumo, problema, decisão,
 * resultado e números. Embaixo, a barra de status leva ao caso inteiro.
 */

type Linha = { texto: string; tipo: "cita" | "h1" | "h2" | "item" | "texto" }

function linhasDo(caso: CasoMock, rotulos: RotulosMock): Linha[] {
  const secao = (titulo: string, texto: string): Linha[] => [
    { texto: titulo, tipo: "h2" },
    { texto, tipo: "texto" },
  ]
  return [
    { texto: caso.titulo, tipo: "h1" },
    { texto: caso.resumo, tipo: "cita" },
    ...secao(rotulos.problema, caso.problema),
    ...secao(rotulos.decisao, caso.decisao),
    ...secao(rotulos.resultado, caso.resultado),
    ...(caso.metricas.length
      ? [{ texto: rotulos.numeros, tipo: "h2" } as const]
      : []),
    ...caso.metricas.map((m): Linha => ({
      texto: `${m.valor}|${m.rotulo}`,
      tipo: "item",
    })),
  ]
}

const MARCA = { cita: ">", h1: "#", h2: "##", item: "-", texto: "" }

function Conteudo({ linha }: { linha: Linha }) {
  const [valor, rotulo] = linha.texto.split("|")
  return (
    <span
      className={cn(
        "text-pretty",
        linha.tipo === "h1" && "text-2xl font-semibold tracking-tight",
        linha.tipo === "h2" && "font-mono text-sm font-semibold",
        linha.tipo === "cita" && "text-muted-foreground italic",
        linha.tipo === "texto" && "max-w-prose text-foreground/85",
        linha.tipo === "item" && "font-mono text-sm",
      )}
    >
      {MARCA[linha.tipo] ? (
        <span aria-hidden className="font-mono text-vinho-claro">
          {MARCA[linha.tipo]}{" "}
        </span>
      ) : null}
      {linha.tipo === "item" ? (
        <>
          <span className="text-vinho-claro">{valor}</span> {rotulo}
        </>
      ) : (
        linha.texto
      )}
    </span>
  )
}

function Editor({ caso, rotulos }: { caso: CasoMock; rotulos: RotulosMock }) {
  const linhas = linhasDo(caso, rotulos)
  return (
    <div className="flex min-w-0 flex-col lg:sticky lg:top-20 lg:self-start">
      <div className="flex border-b border-border font-mono text-xs">
        <span className="flex items-center gap-2 border-r border-b border-border border-b-vinho-claro px-4 py-2.5">
          <FileText aria-hidden className="size-3.5 text-vinho-claro" />
          {caso.slug}.md
        </span>
      </div>
      <ol className="flex flex-col gap-3 p-5 md:p-8">
        {linhas.map((linha, i) => (
          <li
            key={`${linha.tipo}-${i}`}
            className={cn(
              "grid grid-cols-[2rem_1fr] gap-4",
              linha.tipo === "h2" && "mt-4",
            )}
          >
            <span
              aria-hidden
              className="pt-1 text-right font-mono text-xs text-muted-foreground select-none"
            >
              {i + 1}
            </span>
            <Conteudo linha={linha} />
          </li>
        ))}
      </ol>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-5 py-2.5 font-mono text-xs text-muted-foreground">
        <span>
          {caso.projeto} · {caso.stack.join(", ")} · {caso.data}
        </span>
        <Link
          href={linkDoCaso(caso.slug)}
          className="rounded-md bg-vinho px-3 py-1.5 text-foreground transition-colors hover:bg-vinho-claro"
        >
          {rotulos.ler} →
        </Link>
      </div>
    </div>
  )
}

function Pasta({
  aberta,
  alternar,
  casos,
  nome,
  abrir,
  atual,
}: {
  abrir: (slug: string) => void
  aberta: boolean
  alternar: () => void
  atual: string
  casos: CasoMock[]
  nome: string
}) {
  return (
    <li>
      <button
        type="button"
        aria-expanded={aberta}
        onClick={alternar}
        className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left hover:bg-muted"
      >
        <ChevronRight
          aria-hidden
          className={cn("size-3.5 transition-transform", aberta && "rotate-90")}
        />
        {nome}/
      </button>
      {aberta ? (
        <ul className="ml-3.5 border-l border-border pl-2">
          {casos.map((caso) => (
            <li key={caso.slug}>
              <button
                type="button"
                aria-current={caso.slug === atual}
                onClick={() => abrir(caso.slug)}
                className={cn(
                  "w-full truncate rounded-md px-2 py-1.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  caso.slug === atual &&
                    "bg-vinho/30 text-foreground hover:bg-vinho/30",
                )}
              >
                {caso.slug}.md
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  )
}

export function MockIde({ casos, projetos, rotulos }: PropsMock) {
  const [atual, setAtual] = useState(casos[0]?.slug ?? "")
  const caso = casos.find((c) => c.slug === atual) ?? casos[0]
  const [abertas, setAbertas] = useState(() => new Set([caso?.projetoSlug]))
  const alternar = (slug: string) =>
    setAbertas((antes) => {
      const novas = new Set(antes)
      if (!novas.delete(slug)) novas.add(slug)
      return novas
    })
  if (!caso) return null
  return (
    <Janela
      arquivo={`~/rodrigo-vieira/casos/${caso.projetoSlug}/${caso.slug}.md`}
    >
      <div className="grid lg:min-h-160 lg:grid-cols-[18rem_1fr]">
        <ul className="border-b border-border p-3 font-mono text-xs lg:border-r lg:border-b-0">
          <li className="px-2 py-1.5 text-muted-foreground">casos/</li>
          {projetos.map((p) => (
            <Pasta
              key={p.slug}
              abrir={setAtual}
              aberta={abertas.has(p.slug)}
              alternar={() => alternar(p.slug)}
              atual={atual}
              casos={casos.filter((c) => c.projetoSlug === p.slug)}
              nome={p.slug}
            />
          ))}
        </ul>
        <Editor caso={caso} rotulos={rotulos} />
      </div>
    </Janela>
  )
}
