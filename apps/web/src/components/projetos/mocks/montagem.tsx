"use client"

import { Lock } from "lucide-react"
import { useEffect, useRef } from "react"

import { Comando } from "@/components/inicio/comando"
import { decodificar } from "@/components/inicio/embaralhar"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { CASOS } from "./casos"
import { DESTAQUES } from "./destaques"
import { Numeros } from "./mock-cinema"
import { FichaTecnica } from "./mock-cinema-3"
import { Historia } from "./mock-cinema-4"
import { type PropsMock, Surgir, Voltar } from "./partes"
import { PROXIMOS } from "./proximo"

/*
 * A página de projeto montada com as partes que o Rodrigo escolheu (30/12):
 * o topo do mock 3 (com o "código privado" decifrando no fecho da ficha),
 * a mídia do 1 (o componente da página atual, refeito), a história do 4 e
 * os números do 1. Destaques, casos e o próximo projeto ainda em aberto:
 * cada um troca pelo painel (`?destaques`, `?casos`, `?proximo`).
 */

export interface Escolha {
  casos: number
  destaques: number
  proximo: number
}

/** O texto chega embaralhado e assenta, como o Jogar do cabeçalho. */
function Decifrar({ texto }: { texto: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const alvo = ref.current
    if (!alvo || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    alvo.textContent = ""
    const efeito = decodificar({
      atraso: 0.6,
      escrever: (parcial) => {
        alvo.textContent = parcial
      },
      final: texto,
    })
    return () => {
      efeito.kill()
      alvo.textContent = texto
    }
  }, [texto])
  return (
    <span className="relative">
      {/* O invisível segura a largura enquanto as letras trocam. */}
      <span aria-hidden className="invisible">
        {texto}
      </span>
      <span
        ref={ref}
        aria-hidden
        className="absolute inset-0 whitespace-nowrap"
      >
        {texto}
      </span>
      <span className="sr-only">{texto}</span>
    </span>
  )
}

/**
 * O fecho da ficha técnica, no mono do status: o cadeado e o "código
 * privado" decifrando, ou o link do repositório quando ele é aberto.
 */
function LinhaCodigo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { codigo, privado } = projeto.links
  const classe =
    "flex w-fit items-center gap-2 py-4 font-mono text-xs text-muted-foreground uppercase"
  if (privado)
    return (
      <p className={classe}>
        <Lock aria-hidden className="size-3 text-vinho-claro" />
        <Decifrar texto={rotulos.codigoPrivado} />
      </p>
    )
  if (!codigo) return null
  return (
    <a
      href={codigo}
      target="_blank"
      rel="noreferrer"
      className={cn(classe, "transition-colors hover:text-foreground")}
    >
      <Decifrar texto={`${rotulos.codigo} ↗`} />
    </a>
  )
}

/** O topo do mock 3, com o código no fecho da ficha e só o "ver no ar". */
function Topo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <header className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
      <div className="flex flex-col gap-8 lg:col-span-8">
        <Voltar rotulos={rotulos} />
        <div className="flex flex-col gap-5">
          <Comando texto={`cd projetos/${projeto.slug}`} />
          <h1 className="text-6xl font-semibold tracking-tighter text-balance md:text-8xl lg:text-9xl">
            {projeto.nome}
          </h1>
        </div>
        <p className="max-w-2xl text-xl leading-snug text-pretty text-muted-foreground md:text-2xl">
          {projeto.resumo}
        </p>
        {projeto.links.demo ? (
          <a
            href={projeto.links.demo}
            target="_blank"
            rel="noreferrer"
            className="w-fit rounded-full bg-vinho px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-vinho-claro"
          >
            {rotulos.verNoAr} ↗
          </a>
        ) : null}
      </div>
      <FichaTecnica
        className="lg:col-span-4 lg:self-end"
        projeto={projeto}
        rotulos={rotulos}
      >
        <LinhaCodigo projeto={projeto} rotulos={rotulos} />
      </FichaTecnica>
    </header>
  )
}

export function Montagem({
  escolha,
  ...props
}: PropsMock & { escolha: Escolha }) {
  const { projeto, rotulos } = props
  const Destaques = DESTAQUES[escolha.destaques - 1] ?? DESTAQUES[0]
  const Casos = CASOS[escolha.casos - 1] ?? CASOS[0]
  const Proximo = PROXIMOS[escolha.proximo - 1] ?? PROXIMOS[0]
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <Surgir>
        <MidiaProjeto
          capa={projeto.capa}
          fotos={projeto.fotos}
          idioma={props.idioma}
          nome={projeto.nome}
          rotulos={rotulos.midia}
          video={projeto.video}
        />
      </Surgir>
      <Historia ficha={false} projeto={projeto} rotulos={rotulos} />
      {Destaques ? <Destaques {...props} /> : null}
      <Numeros projeto={projeto} rotulos={rotulos} />
      {Casos ? <Casos {...props} /> : null}
      {Proximo ? <Proximo projeto={projeto} rotulos={rotulos} /> : null}
    </div>
  )
}

export const OPCOES = {
  casos: CASOS.length,
  destaques: DESTAQUES.length,
  proximo: PROXIMOS.length,
} as const
