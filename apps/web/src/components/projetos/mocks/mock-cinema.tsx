"use client"

import { type ReactNode } from "react"

import { Comando } from "@/components/inicio/comando"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { ScrollVelocity } from "@/components/reactbits/scroll-velocity"

import {
  type PropsMock,
  Acoes,
  Casos,
  Ficha,
  Numero,
  Proximo,
  ROTULO,
  Status,
  Surgir,
  useAreaDeRolagem,
  Voltar,
} from "./partes"

/*
 * Mock 1, "cinema", na linha que o Rodrigo pediu ao escolhê-lo (30/12):
 * "minimalismo, mas tudo bem trabalhado". Menos peças: a stack numa faixa
 * só e apagada, as seções separadas por um fio com o rótulo preso à
 * esquerda, destaques em lista com fios, números soltos no espaço.
 */

/** A stack numa faixa só, apagada, no ritmo da rolagem (React Bits). */
export function FaixaStack({ stack }: { stack: string[] }) {
  const area = useAreaDeRolagem()
  // Mesma altura da faixa (linha 1 × fonte), para não pular ao montar.
  if (!area) return <div className="h-[clamp(1.75rem,3.5vw,3rem)]" />
  // O ponto vinho entre cada item, não só entre as cópias: "Stripe
  // Connect TypeScript" emendado não se lê.
  const linha = stack.map((item, i) => (
    <span key={item}>
      {i > 0 ? <span className="text-vinho-claro"> · </span> : null}
      {item}
    </span>
  ))
  return (
    <ScrollVelocity
      scrollContainerRef={area}
      texts={[linha]}
      velocity={28}
      separator={<span className="text-vinho-claro">·</span>}
      fadeEdges
      color="var(--color-muted-foreground)"
      fontSize="clamp(1.75rem, 3.5vw, 3rem)"
      fontWeight={500}
      scrollerClassName="tracking-tight"
    />
  )
}

/**
 * Uma seção: fio em cima, rótulo parado à esquerda e o conteúdo ao lado. O
 * rótulo não acompanha a rolagem (preso, ele parecia se arrastar; 31/12).
 */
export function Secao({
  children,
  lado,
}: {
  children: ReactNode
  lado: ReactNode
}) {
  return (
    <section className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-3">{lado}</div>
      <div className="lg:col-span-9">{children}</div>
    </section>
  )
}

/** A descrição: o primeiro parágrafo como abertura, o resto mais baixo. */
export function Historia({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <Secao lado={<Ficha projeto={projeto} rotulos={rotulos} stack={false} />}>
      <div className="flex max-w-3xl flex-col gap-6">
        {projeto.descricao.map((paragrafo, i) => (
          <Surgir key={paragrafo}>
            <p
              className={
                i === 0
                  ? "text-2xl leading-snug text-pretty md:text-3xl"
                  : "text-lg leading-relaxed text-pretty text-muted-foreground"
              }
            >
              {paragrafo}
            </p>
          </Surgir>
        ))}
      </div>
    </Secao>
  )
}

/** Os destaques em lista, com fio entre eles e o número em mono vinho. */
export function Destaques({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.destaques}</h2>}>
      <ol className="flex flex-col divide-y divide-border">
        {projeto.destaques.map((item, i) => (
          <li
            key={item}
            className="group grid grid-cols-[3rem_1fr] items-baseline py-5 text-lg text-pretty first:pt-0 last:pb-0"
          >
            <span className="font-mono text-xs text-vinho-claro">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
              {item}
            </span>
          </li>
        ))}
      </ol>
    </Secao>
  )
}

/** Os números soltos no espaço, contando quando aparecem (CountUp). */
export function Numeros({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.numeros}</h2>}>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-12 md:grid-cols-4">
        {projeto.metricas.map((m, i) => (
          <Surgir key={m.rotulo} atraso={i * 0.08}>
            <div className="flex flex-col-reverse gap-3">
              <dt className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </dt>
              <dd className="font-numeros text-6xl leading-none md:text-7xl">
                <Numero valor={m.valor} />
              </dd>
            </div>
          </Surgir>
        ))}
      </dl>
    </Secao>
  )
}

/** Nome enorme; o comando e o status na mesma linha, em cima dele. */
export function Topo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <header className="flex flex-col gap-10">
      <Voltar rotulos={rotulos} />
      <div className="flex flex-col gap-5">
        {/* O status na mesma linha do comando, à direita (pedido, 30/12). */}
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <Comando texto={`cd projetos/${projeto.slug}`} />
          <Status projeto={projeto} />
        </div>
        <h1 className="text-6xl font-semibold tracking-tighter text-balance md:text-8xl lg:text-9xl">
          {projeto.nome}
        </h1>
      </div>
      <div className="grid items-baseline-last gap-8 lg:grid-cols-[1fr_auto]">
        <p className="max-w-2xl text-xl leading-snug text-pretty text-muted-foreground md:text-2xl">
          {projeto.resumo}
        </p>
        <Acoes projeto={projeto} rotulos={rotulos} />
      </div>
    </header>
  )
}

export function MockCinema({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <div className="flex flex-col gap-10">
        <Surgir>
          <MidiaProjeto
            capa={projeto.capa}
            fotos={projeto.fotos}
            idioma={idioma}
            nome={projeto.nome}
            rotulos={rotulos.midia}
            video={projeto.video}
          />
        </Surgir>
        <FaixaStack stack={projeto.stack} />
      </div>
      <Historia projeto={projeto} rotulos={rotulos} />
      <Destaques projeto={projeto} rotulos={rotulos} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos discreto projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
