"use client"

import { Activity, CalendarDays, Globe } from "lucide-react"
import { type ReactNode } from "react"

import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import SpotlightCard from "@/components/reactbits/spotlight-card"

import {
  type PropsMock,
  Acoes,
  Casos,
  Meta,
  Numero,
  Proximo,
  Surgir,
} from "./partes"

/** Selo no jeito dos shields de README: ícone em cinza, valor em vinho. */
function Selo({ children, valor }: { children: ReactNode; valor: string }) {
  return (
    <span className="inline-flex overflow-hidden rounded-md font-mono text-xs">
      <span className="grid place-items-center bg-muted px-2 text-muted-foreground">
        {children}
      </span>
      <span className="bg-vinho/40 px-2 py-1 text-foreground">{valor}</span>
    </span>
  )
}

/** Um "##" do README: o título em mono com o sinal em vinho. */
function Secao({ children, titulo }: { children: ReactNode; titulo: string }) {
  return (
    <Surgir className="flex flex-col gap-5">
      <h2 className="font-mono text-2xl font-semibold tracking-tight">
        <span className="text-vinho-claro">##</span> {titulo}
      </h2>
      {children}
    </Surgir>
  )
}

/** O `projeto.json` ao lado, com chaves apagadas e valores claros. */
function Json({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const linhas: [string, string][] = [
    [rotulos.papel.toLowerCase(), projeto.papel],
    [rotulos.cliente.toLowerCase(), projeto.cliente],
  ]
  return (
    <pre className="overflow-x-auto rounded-xl border border-border bg-background/60 p-5 font-mono text-xs leading-6 text-muted-foreground">
      <span className="text-foreground/50">{`// ${projeto.slug}.json`}</span>
      {"\n{\n"}
      {linhas.map(([chave, valor]) => (
        <span key={chave}>
          {"  "}
          <span className="text-vinho-claro">&quot;{chave}&quot;</span>:{" "}
          <span className="text-foreground">&quot;{valor}&quot;</span>,{"\n"}
        </span>
      ))}
      {"  "}
      <span className="text-vinho-claro">
        &quot;{rotulos.stack.toLowerCase()}&quot;
      </span>
      : [{"\n"}
      {projeto.stack.map((item) => (
        <span key={item}>
          {"    "}
          <span className="text-foreground">&quot;{item}&quot;</span>,{"\n"}
        </span>
      ))}
      {"  ]\n}"}
    </pre>
  )
}

/** Os números em cartões com a luz que segue o mouse (React Bits). */
function Numeros({ projeto }: { projeto: PropsMock["projeto"] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projeto.metricas.map((m) => (
        <SpotlightCard
          key={m.rotulo}
          spotlightColor="rgba(224, 72, 104, 0.35)"
          className="border border-border p-6"
        >
          <p className="font-numeros text-6xl leading-none">
            <Numero valor={m.valor} />
          </p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            {m.rotulo}
          </p>
        </SpotlightCard>
      ))}
    </div>
  )
}

/** O conteúdo do README: título, selos, resumo, vídeo e seções. */
function Readme({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex min-w-0 flex-col gap-12">
      <div className="flex flex-col gap-5">
        <h1 className="font-mono text-5xl font-semibold tracking-tight md:text-7xl">
          <span className="text-vinho-claro">#</span> {projeto.nome}
        </h1>
        <div className="flex flex-wrap gap-2">
          <Selo valor={projeto.status}>
            <Activity className="size-3.5" />
          </Selo>
          <Selo valor={projeto.periodo}>
            <CalendarDays className="size-3.5" />
          </Selo>
          <Selo valor={projeto.mercados.join(" · ")}>
            <Globe className="size-3.5" />
          </Selo>
        </div>
        <blockquote className="border-l-2 border-vinho-claro pl-5 text-xl text-pretty text-foreground/85">
          {projeto.resumo}
        </blockquote>
        <Acoes projeto={projeto} rotulos={rotulos} />
      </div>
      <MidiaProjeto
        capa={projeto.capa}
        fotos={projeto.fotos}
        idioma={idioma}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        video={projeto.video}
      />
      <Secao titulo={rotulos.papel}>
        {projeto.descricao.map((p) => (
          <p key={p} className="text-lg text-pretty text-foreground/85">
            {p}
          </p>
        ))}
      </Secao>
      {projeto.metricas.length > 0 ? (
        <Secao titulo={rotulos.numeros}>
          <Numeros projeto={projeto} />
        </Secao>
      ) : null}
      <Secao titulo={rotulos.destaques}>
        <ul className="flex flex-col gap-3 font-mono text-sm">
          {projeto.destaques.map((item) => (
            <li key={item} className="flex gap-3 text-pretty">
              <span className="text-vinho-claro">[x]</span>
              <span className="font-sans text-base">{item}</span>
            </li>
          ))}
        </ul>
      </Secao>
    </div>
  )
}

/**
 * Mock 2, "readme": o projeto como o README do Sobre, numa janela de
 * editor: selos no jeito dos shields, o resumo em citação, seções "##", os
 * números em cartões com luz que segue o mouse (SpotlightCard, do React
 * Bits) e o `projeto.json` preso ao lado.
 */
export function MockReadme(props: PropsMock) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-16">
      <Meta projeto={projeto} rotulos={rotulos} />
      <div className="overflow-clip rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
          <span aria-hidden className="size-3 rounded-full bg-vinho-claro" />
          <span
            aria-hidden
            className="size-3 rounded-full bg-muted-foreground"
          />
          <span aria-hidden className="size-3 rounded-full bg-foreground/30" />
          <span className="ml-3 truncate font-mono text-xs text-muted-foreground">
            ~/rodrigo-vieira/projetos/{projeto.slug}/README.md
          </span>
        </div>
        <div className="grid grid-cols-1 gap-12 p-6 md:p-10 lg:grid-cols-[1fr_20rem]">
          <Readme {...props} />
          <aside className="min-w-0 self-start lg:sticky lg:top-28">
            <Json projeto={projeto} rotulos={rotulos} />
          </aside>
        </div>
      </div>
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
