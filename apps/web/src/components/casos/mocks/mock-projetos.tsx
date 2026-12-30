import Image from "next/image"

import { Link } from "@/i18n/navigation"

import {
  type CasoMock,
  type ProjetoMock,
  type PropsMock,
  Cabecalho,
  CartaoMock,
} from "./partes"

/** A coluna fixa de um projeto: a arte, o nome e quantos casos ele tem. */
function Lado({
  projeto,
  rotulos,
}: {
  projeto: ProjetoMock
  rotulos: PropsMock["rotulos"]
}) {
  return (
    <div className="flex flex-col gap-4 self-start lg:sticky lg:top-24">
      {projeto.capa ? (
        <div className="relative aspect-video overflow-hidden rounded-xl border border-border">
          <Image
            src={projeto.capa}
            alt=""
            fill
            sizes="16rem"
            className="object-cover"
          />
        </div>
      ) : null}
      <h2 className="text-3xl font-semibold tracking-tight">
        <Link
          href={{
            params: { slug: projeto.slug },
            pathname: "/projetos/[slug]",
          }}
          className="transition-colors hover:text-vinho-claro"
        >
          {projeto.nome} →
        </Link>
      </h2>
      <p className="font-mono text-xs text-muted-foreground">
        <span className="text-vinho-claro">❯</span> {projeto.total}{" "}
        {rotulos.titulo.toLowerCase()}
      </p>
    </div>
  )
}

/**
 * Mock 4, "por projeto": os mesmos cartões, agrupados por projeto. Ao lado
 * de cada grupo, a arte e o nome do projeto ficam presos enquanto se rola.
 */
export function MockProjetos({ casos, projetos, rotulos }: PropsMock) {
  const doProjeto = (slug: string): CasoMock[] =>
    casos.filter((caso) => caso.projetoSlug === slug)
  return (
    <>
      <Cabecalho rotulos={rotulos} />
      {projetos.map((projeto) => (
        <section
          key={projeto.slug}
          className="mt-20 grid gap-8 lg:grid-cols-[16rem_1fr]"
        >
          <Lado projeto={projeto} rotulos={rotulos} />
          <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doProjeto(projeto.slug).map((caso) => (
              <li key={caso.slug}>
                <CartaoMock
                  caso={caso}
                  className="aspect-4/5"
                  ler={rotulos.ler}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
