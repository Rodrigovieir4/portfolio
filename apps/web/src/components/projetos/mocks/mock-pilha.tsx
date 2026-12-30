"use client"

import Image from "next/image"

import { Comando } from "@/components/inicio/comando"
import Stack from "@/components/reactbits/stack"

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
  Video,
} from "./partes"

/** As telas numa pilha que passa sozinha e se arrasta (Stack, React Bits). */
function Pilha({ projeto }: { projeto: PropsMock["projeto"] }) {
  const fotos = projeto.fotos.length > 0 ? projeto.fotos : [projeto.capa]
  const cartas = fotos
    .filter((foto): foto is string => Boolean(foto))
    .slice(0, 8)
    .map((foto) => (
      <Image
        key={foto}
        src={foto}
        alt=""
        fill
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="object-cover object-top"
      />
    ))
  return (
    <div className="relative aspect-4/3 w-full">
      <Stack
        cards={cartas}
        layout="cascade"
        visible={4}
        radius={20}
        frame={1}
        frameColor="var(--color-border)"
        autoplay
        autoplayDelay={3200}
        pauseOnHover
        sendToBackOnClick
      />
    </div>
  )
}

/** Os números em grade 2 por 2, cada um num quadro com fio vinho. */
function Numeros({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <div className="flex flex-col gap-6">
      <p className={ROTULO}>{rotulos.numeros}</p>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border">
        {projeto.metricas.map((m) => (
          <div
            key={m.rotulo}
            className="flex flex-col-reverse gap-3 bg-background p-6 md:p-8"
          >
            <dt className="font-mono text-xs text-muted-foreground">
              {m.rotulo}
            </dt>
            <dd className="font-numeros text-6xl leading-none text-vinho-claro md:text-7xl">
              <Numero valor={m.valor} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** Descrição e destaques numa coluna, os números ao lado. */
function Corpo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <section className="grid gap-16 lg:grid-cols-[1.2fr_1fr]">
      <Surgir className="flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          {projeto.descricao.map((p) => (
            <p key={p} className="text-xl text-pretty text-foreground/85">
              {p}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-5">
          <p className={ROTULO}>{rotulos.destaques}</p>
          <ol className="flex flex-col divide-y divide-border border-y border-border">
            {projeto.destaques.map((item, i) => (
              <li key={item} className="flex gap-5 py-4 text-pretty">
                <span className="font-mono text-xs text-vinho-claro">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </div>
      </Surgir>
      <Surgir atraso={0.1} className="self-start lg:sticky lg:top-28">
        <Numeros projeto={projeto} rotulos={rotulos} />
      </Surgir>
    </section>
  )
}

/**
 * Mock 4, "pilha": abre dividido, o texto de um lado e as telas do outro
 * numa pilha de cartas que passa sozinha, para no mouse e se arrasta
 * (Stack, do React Bits). Embaixo, o vídeo, o texto e os números.
 */
export function MockPilha(props: PropsMock) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-24">
      <header className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col gap-7">
          <Meta projeto={projeto} rotulos={rotulos} />
          <Comando texto={`open projetos/${projeto.slug}`} />
          <h1 className="text-6xl font-semibold tracking-tight text-balance md:text-8xl">
            {projeto.nome}
          </h1>
          <p className="text-xl text-pretty text-muted-foreground">
            {projeto.resumo}
          </p>
          <Acoes projeto={projeto} rotulos={rotulos} />
          <Ficha
            projeto={projeto}
            rotulos={rotulos}
            className="border-t border-border pt-7"
          />
        </div>
        <Pilha projeto={projeto} />
      </header>
      {projeto.video ? (
        <Surgir>
          <Video
            {...props}
            className="w-full rounded-3xl border border-border"
          />
        </Surgir>
      ) : null}
      <Corpo projeto={projeto} rotulos={rotulos} />
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
