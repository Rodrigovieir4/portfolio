"use client"

import { Comando } from "@/components/inicio/comando"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { ScrollVelocity } from "@/components/reactbits/scroll-velocity"

import {
  type PropsMock,
  Acoes,
  Casos,
  Ficha,
  Meta,
  Numero,
  Proximo,
  ROTULO,
  Surgir,
  useAreaDeRolagem,
} from "./partes"

/** A stack correndo em duas faixas, no ritmo da rolagem (React Bits). */
function FaixaStack({ stack }: { stack: string[] }) {
  const area = useAreaDeRolagem()
  if (!area) return <div className="h-48" />
  return (
    <ScrollVelocity
      scrollContainerRef={area}
      texts={[stack.join(" "), [...stack].reverse().join(" ")]}
      velocity={35}
      separator={<span className="text-vinho-claro">✦</span>}
      outlineAlternate
      fadeEdges
      fontSize="clamp(2.5rem, 6vw, 5.5rem)"
      fontWeight={600}
      parallaxClassName="py-1"
      scrollerClassName="tracking-tight"
    />
  )
}

/** Os números em fila, enormes, separados por fios. */
function NumerosGrandes({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <section className="flex flex-col gap-8">
      <h2 className={ROTULO}>{rotulos.numeros}</h2>
      <dl className="grid grid-cols-2 gap-y-10 lg:grid-cols-4">
        {projeto.metricas.map((m, i) => (
          <Surgir key={m.rotulo} atraso={i * 0.08}>
            <div className="flex flex-col-reverse gap-3 border-l border-border pl-6">
              <dt className="font-mono text-xs text-muted-foreground">
                {m.rotulo}
              </dt>
              <dd className="font-numeros text-7xl leading-none md:text-8xl">
                <Numero valor={m.valor} />
              </dd>
            </div>
          </Surgir>
        ))}
      </dl>
    </section>
  )
}

/** A história do projeto e, ao lado, a ficha presa na rolagem. */
function Historia({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <section className="grid gap-12 lg:grid-cols-12">
      <div className="flex flex-col gap-8 lg:col-span-7">
        {projeto.descricao.map((paragrafo, i) => (
          <Surgir key={paragrafo}>
            <p
              className={
                i === 0
                  ? "text-2xl text-pretty md:text-3xl"
                  : "text-xl text-pretty text-foreground/80"
              }
            >
              {paragrafo}
            </p>
          </Surgir>
        ))}
        <ol className="mt-6 flex flex-col gap-5">
          <li className={ROTULO}>{rotulos.destaques}</li>
          {projeto.destaques.map((item, i) => (
            <li key={item} className="flex gap-5 text-lg text-pretty">
              <span className="font-numeros text-2xl text-vinho-claro">
                {String(i + 1).padStart(2, "0")}
              </span>
              {item}
            </li>
          ))}
        </ol>
      </div>
      <Ficha
        projeto={projeto}
        rotulos={rotulos}
        className="self-start lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9"
      />
    </section>
  )
}

/**
 * Mock 1, "cinema": o nome enorme, o vídeo de apresentação logo abaixo e a
 * stack correndo com a rolagem (ScrollVelocity, do React Bits); depois a
 * história, os números contando (CountUp) e o próximo projeto, grande.
 */
export function MockCinema({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <header className="flex flex-col gap-8">
        <Meta projeto={projeto} rotulos={rotulos} />
        <div className="flex flex-col gap-4">
          <Comando texto={`cd projetos/${projeto.slug}`} />
          <h1 className="text-6xl font-semibold tracking-tighter text-balance md:text-8xl lg:text-9xl">
            {projeto.nome}
          </h1>
        </div>
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <p className="max-w-3xl text-2xl text-pretty text-muted-foreground md:text-3xl">
            {projeto.resumo}
          </p>
          <Acoes projeto={projeto} rotulos={rotulos} />
        </div>
      </header>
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
      <Historia projeto={projeto} rotulos={rotulos} />
      <NumerosGrandes projeto={projeto} rotulos={rotulos} />
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
