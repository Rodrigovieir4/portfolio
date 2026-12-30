"use client"

import { Link } from "@/i18n/navigation"

import {
  type CasoMock,
  type PropsMock,
  Cabecalho,
  Filtro,
  linkDoCaso,
  useFiltro,
} from "./partes"

/*
 * Mock 1, "git log": a página vira o histórico do repositório de casos.
 * Um trilho vinho desce pela esquerda, como o grafo do git, com um ponto
 * por caso; o ponto acende e um laser corre embaixo da linha no hover.
 * Todos os casos numa página só, com filtro por projeto em forma de flag.
 */

function LinhaLog({ caso }: { caso: CasoMock }) {
  const numero = caso.metricas[0]
  return (
    <li className="relative">
      <Link
        href={linkDoCaso(caso.slug)}
        className="group relative grid gap-x-10 gap-y-3 py-7 pl-10 outline-none md:grid-cols-[1fr_auto]"
      >
        <span
          aria-hidden
          className="absolute top-9 left-3 size-2.5 -translate-x-1/2 rounded-full border border-vinho-claro bg-background transition-all duration-300 group-hover:scale-125 group-hover:bg-vinho-claro group-hover:luz-vinho group-focus-visible:bg-vinho-claro"
        />
        <span className="flex flex-col gap-2">
          <span className="font-mono text-xs text-muted-foreground">
            <span className="text-vinho-claro">{caso.projeto}</span>
            {" · "}
            {caso.data}
            {" · "}
            {caso.stack.slice(0, 3).join(", ")}
          </span>
          <span className="text-2xl font-semibold tracking-tight text-balance transition-colors group-hover:text-vinho-claro md:text-3xl">
            {caso.titulo}
          </span>
          <span className="line-clamp-2 max-w-2xl text-pretty text-muted-foreground">
            {caso.resumo}
          </span>
        </span>
        {numero ? (
          <span className="flex flex-col md:items-end md:pt-6 md:text-right">
            <span className="font-numeros text-4xl leading-none md:text-5xl">
              {numero.valor}
            </span>
            <span className="mt-1 max-w-48 font-mono text-xs text-muted-foreground">
              {numero.rotulo}
            </span>
          </span>
        ) : null}
        <span
          aria-hidden
          className="absolute bottom-0 left-10 h-px w-full origin-left scale-x-0 bg-vinho-claro transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
      </Link>
    </li>
  )
}

export function MockLog({ casos, projetos, rotulos }: PropsMock) {
  const { filtro, setFiltro, visiveis } = useFiltro(casos)
  return (
    <>
      <Cabecalho comando="git log --casos" rotulos={rotulos} />
      <Filtro
        filtro={filtro}
        prefixo="--"
        projetos={projetos}
        rotulos={rotulos}
        setFiltro={setFiltro}
        total={casos.length}
      />
      <ol className="relative mt-8 overflow-clip border-t border-border">
        <span
          aria-hidden
          className="absolute top-0 bottom-0 left-3 w-px bg-linear-to-b from-vinho-claro via-vinho/60 to-transparent"
        />
        {visiveis.map((caso) => (
          <LinhaLog key={caso.slug} caso={caso} />
        ))}
      </ol>
    </>
  )
}
