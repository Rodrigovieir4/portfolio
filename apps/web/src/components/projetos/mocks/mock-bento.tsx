"use client"

import { useMemo } from "react"

import { Comando } from "@/components/inicio/comando"
import { LogoLoop } from "@/components/reactbits/logo-loop"
import TiltedCard from "@/components/reactbits/tilted-card"
import { cn } from "@/lib/utils"

import {
  type PropsMock,
  Acoes,
  Casos,
  Meta,
  Numero,
  Proximo,
  ROTULO,
  Surgir,
  Video,
} from "./partes"

const BLOCO = "rounded-3xl border border-border bg-card p-6 md:p-8"

/** O vídeo de apresentação (ou a arte, sem vídeo) no bloco maior. */
function Destaque(props: PropsMock) {
  const { projeto } = props
  return (
    <div className="col-span-2 overflow-hidden rounded-3xl border border-border bg-card lg:col-span-8 lg:row-span-2">
      {projeto.video ? (
        <Video {...props} className="size-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={projeto.capa} alt="" className="size-full object-cover" />
      )}
    </div>
  )
}

/** Papel e cliente, ao lado do vídeo. */
function Papel({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const linhas = [
    [rotulos.papel, projeto.papel],
    [rotulos.cliente, projeto.cliente],
  ] as const
  return (
    <div
      className={cn(
        BLOCO,
        "col-span-2 flex flex-col justify-between gap-8 lg:col-span-4 lg:row-span-2",
      )}
    >
      <p className="text-2xl leading-snug text-pretty">{projeto.resumo}</p>
      <dl className="flex flex-col gap-6">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="flex flex-col gap-2">
            <dt className={ROTULO}>{rotulo}</dt>
            <dd className="text-xl text-pretty">{valor}</dd>
          </div>
        ))}
      </dl>
      <Acoes projeto={projeto} rotulos={rotulos} />
    </div>
  )
}

/** A stack inteira passando devagar (LogoLoop, do React Bits). */
function Stack({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  // Memorizado, como na faixa da home; o laço de medida era a coluna.
  const logos = useMemo(
    () =>
      projeto.stack.map((item) => ({
        node: (
          <span className="rounded-full border border-border px-4 py-2 font-mono text-sm text-foreground/85">
            {item}
          </span>
        ),
        title: item,
      })),
    [projeto.stack],
  )
  return (
    <div
      className={cn(
        BLOCO,
        "col-span-2 flex min-w-0 flex-col gap-5 lg:col-span-12",
      )}
    >
      <p className={ROTULO}>{rotulos.stack}</p>
      <LogoLoop
        logos={logos}
        speed={40}
        gap={12}
        logoHeight={40}
        pauseOnHover
        fadeOut
        fadeOutColor="var(--color-card)"
        ariaLabel={rotulos.stack}
      />
    </div>
  )
}

/** Até quatro telas, que inclinam com o mouse (TiltedCard, do React Bits). */
function Telas({ projeto }: { projeto: PropsMock["projeto"] }) {
  return projeto.fotos.slice(0, 4).map((foto, i) => (
    <Surgir
      key={foto}
      atraso={i * 0.06}
      className="lg:col-span-3 [&_img]:object-top"
    >
      <TiltedCard
        imageSrc={foto}
        altText=""
        containerHeight="18rem"
        containerWidth="100%"
        imageHeight="18rem"
        imageWidth="100%"
        rotateAmplitude={10}
        scaleOnHover={1.04}
        showTooltip={false}
        radius={24}
      />
    </Surgir>
  ))
}

/** Os números, um por bloco, contando quando aparecem (CountUp). */
function Numeros({ projeto }: { projeto: PropsMock["projeto"] }) {
  return projeto.metricas.map((m, i) => (
    <Surgir key={m.rotulo} atraso={i * 0.06} className="lg:col-span-3">
      <div className={cn(BLOCO, "flex h-full flex-col justify-between gap-6")}>
        <span className="font-numeros text-5xl leading-none md:text-7xl">
          <Numero valor={m.valor} />
        </span>
        <span className="font-mono text-xs text-muted-foreground">
          {m.rotulo}
        </span>
      </div>
    </Surgir>
  ))
}

/** A descrição e os destaques, lado a lado. */
function Texto({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <>
      <div
        className={cn(BLOCO, "col-span-2 flex flex-col gap-5 lg:col-span-7")}
      >
        {projeto.descricao.map((p) => (
          <p key={p} className="text-lg text-pretty text-foreground/85">
            {p}
          </p>
        ))}
      </div>
      <div className="col-span-2 flex flex-col gap-5 rounded-3xl border border-vinho/50 bg-vinho/15 p-6 md:p-8 lg:col-span-5">
        <p className={ROTULO}>{rotulos.destaques}</p>
        <ul className="flex flex-col gap-4">
          {projeto.destaques.map((item) => (
            <li key={item} className="flex gap-3 text-pretty">
              <span aria-hidden className="text-vinho-claro">
                ❯
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

/**
 * Mock 3, "bento": a página inteira em blocos, como o mosaico dos casos. O
 * vídeo no maior, a ficha ao lado, os números contando (CountUp), a stack
 * passando (LogoLoop) e as telas inclinando com o mouse (TiltedCard), todos
 * do React Bits.
 */
export function MockBento(props: PropsMock) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-16">
      <header className="flex flex-col gap-6">
        <Meta projeto={projeto} rotulos={rotulos} />
        <Comando texto={`cat projetos/${projeto.slug}`} />
        <h1 className="text-6xl font-semibold tracking-tight text-balance md:text-8xl">
          {projeto.nome}
        </h1>
      </header>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-12">
        <Destaque {...props} />
        <Papel projeto={projeto} rotulos={rotulos} />
        <Numeros projeto={projeto} />
        <Stack projeto={projeto} rotulos={rotulos} />
        <Texto projeto={projeto} rotulos={rotulos} />
        <Telas projeto={projeto} />
      </div>
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
