"use client"

import Image from "next/image"
import { type RefObject, useRef } from "react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/** Um caso já traduzido, pronto para o cartão. */
export interface CasoCartao {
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

/** Toca o vídeo com o mouse (ou o foco) no cartão; ao sair, volta ao início. */
function useVideoNoHover() {
  const filme = useRef<HTMLVideoElement>(null)
  const tocar = () => {
    // O navegador pode recusar o play (economia de dados): fica a foto.
    filme.current?.play().catch(() => {})
  }
  const parar = () => {
    const atual = filme.current
    if (!atual) return
    atual.pause()
    atual.currentTime = 0
  }
  return { filme, parar, tocar }
}

/**
 * A foto do caso. Em cartão deitado (`inteira`), do tablet para cima, vai
 * sem corte por cima de uma cópia dela borrada que preenche o resto; a
 * cópia é pequena, porque borrada não precisa de resolução. No resto,
 * preenche o cartão, presa no canto de cima à esquerda, onde fica o título
 * das telas. Com vídeo, a foto sai no hover.
 */
function Fundo({
  caso,
  filme,
  inteira,
  tamanhos,
}: {
  caso: CasoCartao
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
          className="hidden scale-125 object-cover opacity-60 blur-2xl md:block"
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
          "object-cover object-left-top troca-foto",
          inteira && "md:object-contain md:object-top",
          video ? "group-hover:opacity-0" : "group-hover:scale-105",
        )}
      />
    </>
  )
}

/** O primeiro número do caso, num selo de vidro no canto de cima. */
function Selo({ metrica }: { metrica?: CasoCartao["metricas"][number] }) {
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

/** Até três números grandes, no painel do cartão grande. */
function Numeros({ metricas }: { metricas: CasoCartao["metricas"] }) {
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
  caso: CasoCartao
  className?: string
  /** Painel maior, com os números dentro (do tablet para cima). */
  grande?: boolean
  /** Foto sem corte, com fundo borrado: para cartões deitados. */
  inteira?: boolean
  ler: string
  tamanhos?: string
}

/** O painel de vidro, com projeto e data em cima do título. */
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
 * O cartão do caso (o "revelar" de 29/11, melhorado em 30/12): a foto do
 * caso, o primeiro número num selo, o painel de vidro com projeto, data e
 * título, e no hover o resumo abre, o vídeo (se houver) roda e a borda
 * acende com o laser do site. Sem hover (celular), fica a foto e o título.
 */
export function CartaoCaso(props: PropsCartao) {
  const { caso, className, grande, inteira } = props
  const { filme, parar, tocar } = useVideoNoHover()
  const tamanhos =
    props.tamanhos ??
    "(min-width: 1024px) 26rem, (min-width: 768px) 50vw, 100vw"
  return (
    <Link
      href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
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
