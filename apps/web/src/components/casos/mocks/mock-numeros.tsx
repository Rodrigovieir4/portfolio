"use client"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import {
  type CasoMock,
  type PropsMock,
  Cabecalho,
  Filtro,
  linkDoCaso,
  useFiltro,
} from "./partes"

/*
 * Mock 3, "números": o número de cada caso é a capa, na fonte dos números da
 * home, grande e cortado pela borda. Grade em mosaico (um cartão largo a
 * cada seis). No hover, um laser varre o cartão de cima a baixo e o número
 * acende em vinho. Sem foto emprestada de outro projeto.
 */

function Varredura() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -translate-y-full opacity-0 transition-[translate,opacity] duration-1000 ease-out-expo group-hover:translate-y-full group-hover:opacity-100 motion-reduce:hidden"
    >
      <span className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-vinho/30 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-px bg-vinho-claro luz-vinho" />
    </span>
  )
}

function Cartao({ caso, largo }: { caso: CasoMock; largo: boolean }) {
  const numero = caso.metricas[0]
  return (
    <li className={cn(largo && "md:col-span-2")}>
      <Link
        href={linkDoCaso(caso.slug)}
        className="group relative flex h-full min-h-88 flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-border bg-card p-6 transition-colors hover:border-vinho-claro/50 md:p-8"
      >
        <Varredura />
        <span className="flex justify-between gap-4 font-mono text-xs text-muted-foreground">
          <span className="text-vinho-claro">{caso.projeto}</span>
          <span>{caso.data}</span>
        </span>
        <span className="flex flex-col gap-2">
          <span
            className={cn(
              "font-numeros leading-none whitespace-nowrap transition-colors duration-500 group-hover:text-vinho-claro",
              largo ? "text-8xl lg:text-9xl" : "text-7xl lg:text-8xl",
            )}
          >
            {numero?.valor ?? caso.projeto}
          </span>
          {numero ? (
            <span className="max-w-xs font-mono text-xs text-muted-foreground">
              {numero.rotulo}
            </span>
          ) : null}
        </span>
        <span className="text-xl font-semibold tracking-tight text-balance">
          {caso.titulo}
        </span>
      </Link>
    </li>
  )
}

export function MockNumeros({ casos, projetos, rotulos }: PropsMock) {
  const { filtro, setFiltro, visiveis } = useFiltro(casos)
  return (
    <>
      <Cabecalho comando="cat casos/*/metricas.json" rotulos={rotulos} />
      <Filtro
        filtro={filtro}
        projetos={projetos}
        rotulos={rotulos}
        setFiltro={setFiltro}
        total={casos.length}
      />
      <ul className="mt-8 grid grid-flow-row-dense gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visiveis.map((caso, i) => (
          <Cartao key={caso.slug} caso={caso} largo={i % 6 === 0} />
        ))}
      </ul>
    </>
  )
}
