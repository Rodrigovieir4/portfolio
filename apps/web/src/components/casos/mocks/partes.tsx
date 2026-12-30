"use client"

import Image from "next/image"
import { type RefObject, useState } from "react"

import { useVideoNoHover } from "@/components/casos/cartao-revelar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/*
 * Peças comuns aos 5 mocks da página de casos (30/12). Pedido do Rodrigo:
 * partir da página que já existe (o cartão "revelar": foto, painel de vidro
 * e vídeo no hover) e melhorar em cima dela. Saem quando ele escolher um.
 */

/** Um caso já traduzido, pronto para qualquer mock desenhar. */
export interface CasoMock {
  data: string
  /** Uma tela do projeto, diferente para cada caso do mesmo projeto. */
  foto?: string
  metricas: { rotulo: string; valor: string }[]
  projeto: string
  projetoSlug: string
  resumo: string
  slug: string
  titulo: string
  video?: string
}

export interface ProjetoMock {
  /** A arte do projeto (a mesma da página de projetos). */
  capa?: string
  nome: string
  slug: string
  total: number
}

export interface RotulosMock {
  descricao: string
  ler: string
  titulo: string
  todos: string
}

export interface PropsMock {
  casos: CasoMock[]
  projetos: ProjetoMock[]
  rotulos: RotulosMock
}

export const linkDoCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** Título e descrição, iguais aos da página de hoje. */
export function Cabecalho({ rotulos }: { rotulos: RotulosMock }) {
  return (
    <>
      <h1 className="text-5xl font-semibold tracking-tight md:text-7xl">
        {rotulos.titulo}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
        {rotulos.descricao}
      </p>
    </>
  )
}

/** O projeto escolhido no filtro (`null` mostra todos) e o que sobra. */
export function useFiltro(casos: CasoMock[]) {
  const [filtro, setFiltro] = useState<null | string>(null)
  const visiveis = filtro
    ? casos.filter((caso) => caso.projetoSlug === filtro)
    : casos
  return { filtro, setFiltro, visiveis }
}

/** Botões do filtro por projeto, em texto mono, com o total de cada um. */
export function Filtro({
  filtro,
  projetos,
  rotulos,
  setFiltro,
  total,
}: {
  filtro: null | string
  projetos: ProjetoMock[]
  rotulos: RotulosMock
  setFiltro: (slug: null | string) => void
  total: number
}) {
  const opcoes = [{ nome: rotulos.todos, slug: null, total }, ...projetos]
  return (
    <div className="mt-12 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
      {opcoes.map((opcao) => (
        <button
          key={opcao.slug ?? "todos"}
          type="button"
          aria-pressed={filtro === opcao.slug}
          onClick={() => setFiltro(opcao.slug)}
          className={cn(
            "py-1 text-muted-foreground underline-offset-8 transition-colors hover:text-foreground",
            filtro === opcao.slug &&
              "text-vinho-claro underline decoration-vinho-claro hover:text-vinho-claro",
          )}
        >
          {opcao.nome}
          <span className="ml-1.5 text-muted-foreground">{opcao.total}</span>
        </button>
      ))}
    </div>
  )
}

/**
 * A foto do caso. Em cartão deitado (`inteira`), vai sem corte por cima de
 * uma cópia dela borrada que preenche o resto; a cópia é pequena, porque
 * borrada não precisa de resolução. Em cartão em pé, preenche tudo, presa no
 * canto de cima à esquerda, onde fica o título das telas. Com vídeo, a foto
 * sai no hover.
 */
function Fundo({
  caso,
  filme,
  inteira,
  tamanhos,
}: {
  caso: CasoMock
  filme: RefObject<HTMLVideoElement | null>
  inteira?: boolean
  tamanhos: string
}) {
  const { foto, video } = caso
  if (!foto) return null
  return (
    <>
      {inteira ? (
        <Image
          src={foto}
          alt=""
          fill
          sizes="96px"
          className="scale-125 object-cover opacity-60 blur-2xl"
        />
      ) : null}
      {video ? (
        <video
          ref={filme}
          src={video}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          className="absolute inset-0 size-full object-cover"
        />
      ) : null}
      <Image
        src={foto}
        alt=""
        fill
        sizes={tamanhos}
        className={cn(
          "troca-foto",
          inteira
            ? "object-contain object-top"
            : "object-cover object-left-top",
          video ? "group-hover:opacity-0" : "group-hover:scale-105",
        )}
      />
    </>
  )
}

/** O primeiro número do caso, num selo de vidro no canto de cima. */
function Selo({ metrica }: { metrica?: CasoMock["metricas"][number] }) {
  if (!metrica) return null
  return (
    <span className="absolute inset-x-3 top-3 flex">
      <span className="flex min-w-0 items-baseline gap-2 rounded-full bg-void/55 px-3.5 py-1.5 backdrop-blur-xl">
        <span className="shrink-0 font-numeros text-lg whitespace-nowrap text-foreground">
          {metrica.valor}
        </span>
        <span className="truncate text-xs text-foreground/70">
          {metrica.rotulo}
        </span>
      </span>
    </span>
  )
}

/** Até três números grandes, no painel do cartão de destaque. */
function Numeros({ metricas }: { metricas: CasoMock["metricas"] }) {
  if (metricas.length === 0) return null
  return (
    <span className="mt-2 hidden gap-8 md:flex">
      {metricas.slice(0, 3).map((m) => (
        <span key={m.rotulo} className="flex flex-col">
          <span className="font-numeros text-4xl text-foreground">
            {m.valor}
          </span>
          <span className="text-xs text-foreground/70">{m.rotulo}</span>
        </span>
      ))}
    </span>
  )
}

interface PropsCartao {
  /** Resumo sempre à mostra, em vez de abrir só no hover. */
  aberto?: boolean
  caso: CasoMock
  className?: string
  /** Painel maior, com os números dentro, para o caso em destaque. */
  grande?: boolean
  /** Foto sem corte, com fundo borrado: para cartões deitados. */
  inteira?: boolean
  ler: string
  tamanhos?: string
}

/** O painel de vidro do cartão de hoje, com projeto e data em cima. */
function Painel({ aberto, caso, grande, ler }: PropsCartao) {
  return (
    <span
      className={cn(
        "relative m-3 flex flex-col gap-2 rounded-xl bg-void/55 p-5 backdrop-blur-xl",
        grande && "md:m-5 md:max-w-2xl md:p-7",
      )}
    >
      <span className="truncate font-mono text-xs text-vinho-claro">
        ❯ {caso.projeto} · {caso.data}
      </span>
      <span
        className={cn(
          "text-xl font-semibold tracking-tight text-balance",
          grande && "md:text-4xl",
        )}
      >
        {caso.titulo}
      </span>
      {grande ? <Numeros metricas={caso.metricas} /> : null}
      <span
        className={cn(
          "grid transition-all duration-500",
          aberto
            ? "linhas-abertas"
            : "linhas-fechadas group-hover:linhas-abertas group-focus-visible:linhas-abertas",
        )}
      >
        <span className="flex flex-col gap-3 overflow-hidden text-sm text-pretty text-foreground/75">
          {caso.resumo}
          <span className="font-mono text-xs text-vinho-claro">{ler} →</span>
        </span>
      </span>
    </span>
  )
}

/**
 * O cartão "revelar" da página de hoje, melhorado: a foto não corta, cada
 * caso tem a sua, o primeiro número vai num selo, o painel diz de que
 * projeto é e a borda acende com o laser do site no hover.
 */
export function CartaoMock(props: PropsCartao) {
  const { caso, className, grande, inteira } = props
  const { filme, parar, tocar } = useVideoNoHover()
  const tamanhos =
    props.tamanhos ??
    "(min-width: 1024px) 26rem, (min-width: 768px) 50vw, 100vw"
  return (
    <Link
      href={linkDoCaso(caso.slug)}
      onPointerEnter={tocar}
      onPointerLeave={parar}
      onFocus={tocar}
      onBlur={parar}
      className={cn(
        "group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-card",
        className,
      )}
    >
      <Fundo caso={caso} filme={filme} inteira={inteira} tamanhos={tamanhos} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-void/80 to-transparent"
      />
      {grande ? null : <Selo metrica={caso.metricas[0]} />}
      <Painel {...props} />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </Link>
  )
}
