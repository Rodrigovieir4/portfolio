"use client"

import { useLenis } from "@portfolio/ui"

import { Link } from "@/i18n/navigation"

import {
  type CasoMock,
  type ProjetoMock,
  type PropsMock,
  Janela,
  linkDoCaso,
} from "./partes"

/*
 * Mock 2, "casos.md": a página na mesma janela do README do Sobre. Os casos
 * agrupados por projeto, cada grupo um "##"; à esquerda, um índice que fica
 * parado na rolagem e leva ao grupo. Os números viram trechos de código.
 */

const MARCA = "font-mono text-vinho-claro"

function Entrada({ caso }: { caso: CasoMock }) {
  return (
    <li className="flex gap-3 border-t border-border py-6 first:border-t-0">
      <span aria-hidden className={`${MARCA} pt-0.5`}>
        -
      </span>
      <div className="flex flex-col gap-2.5">
        <Link
          href={linkDoCaso(caso.slug)}
          className="w-fit text-xl font-semibold tracking-tight text-balance underline decoration-border underline-offset-6 transition-colors hover:text-vinho-claro hover:decoration-vinho-claro"
        >
          {caso.titulo}
        </Link>
        <p className="max-w-2xl text-pretty text-muted-foreground">
          {caso.resumo}
        </p>
        <div className="flex flex-wrap gap-2">
          {caso.metricas.slice(0, 2).map((m) => (
            <code
              key={m.rotulo}
              className="rounded-md bg-muted px-2 py-1 font-mono text-xs"
            >
              <span className="text-vinho-claro">{m.valor}</span> {m.rotulo}
            </code>
          ))}
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          {caso.stack.join(" · ")} · {caso.data}
        </p>
      </div>
    </li>
  )
}

function Indice({ projetos }: { projetos: ProjetoMock[] }) {
  const lenis = useLenis()
  const ir = (slug: string) => {
    const alvo = document.getElementById(`grupo-${slug}`)
    if (!alvo) return
    const instancia = lenis()
    if (instancia) instancia.scrollTo(alvo, { offset: -120 })
    else alvo.scrollIntoView({ behavior: "smooth" })
  }
  return (
    <nav className="flex flex-col gap-1 self-start font-mono text-sm lg:sticky lg:top-28">
      {projetos.map((p) => (
        <button
          key={p.slug}
          type="button"
          onClick={() => ir(p.slug)}
          className="flex justify-between gap-4 rounded-md px-2 py-1.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <span>
            <span className="text-vinho-claro">#</span> {p.nome}
          </span>
          <span>{p.total}</span>
        </button>
      ))}
    </nav>
  )
}

export function MockReadme({ casos, projetos, rotulos }: PropsMock) {
  return (
    <Janela arquivo="~/rodrigo-vieira/casos.md">
      <div className="grid gap-10 p-6 md:p-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
        <Indice projetos={projetos} />
        <div>
          <h1 className="text-5xl font-semibold tracking-tight md:text-6xl">
            <span aria-hidden className={MARCA}>
              #{" "}
            </span>
            {rotulos.titulo}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-pretty text-muted-foreground">
            {rotulos.descricao}
          </p>
          {projetos.map((p) => (
            <section key={p.slug} id={`grupo-${p.slug}`} className="mt-14">
              <h2 className="mb-2 text-2xl font-semibold tracking-tight">
                <span aria-hidden className={MARCA}>
                  ##{" "}
                </span>
                {p.nome}
              </h2>
              <ul>
                {casos
                  .filter((caso) => caso.projetoSlug === p.slug)
                  .map((caso) => (
                    <Entrada key={caso.slug} caso={caso} />
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Janela>
  )
}
