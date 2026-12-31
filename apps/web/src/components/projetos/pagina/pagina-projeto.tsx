"use client"

import { Lock } from "lucide-react"
import { useEffect, useRef } from "react"

import { Comando } from "@/components/inicio/comando"
import { decodificar } from "@/components/inicio/embaralhar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Casos } from "./casos"
import { Destaques } from "./destaques"
import { FichaTecnica } from "./ficha-tecnica"
import { Historia } from "./historia"
import { Midia } from "./midia"
import { Numeros } from "./numeros"
import { type PropsPagina, Surgir } from "./partes"
import { Proximo } from "./proximo"

/*
 * A página de cada projeto, fechada com o Rodrigo em 31/12: o topo (nome,
 * resumo e a ficha técnica, com o "código privado" decifrando no fecho),
 * a mídia (vídeo e o baralho de telas), a história, os destaques (um por
 * vez, com a rolagem presa enquanto passam), os números, os casos (um por
 * vez, com menu de setas) e o próximo projeto (o `cd ../` do terminal).
 */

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
function LinhaCodigo({ projeto, rotulos }: Omit<PropsPagina, "idioma">) {
  const { codigo, privado } = projeto.links
  const classe =
    "flex w-fit items-center gap-2 py-3 font-mono text-xs text-muted-foreground uppercase"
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

/**
 * O ❯ do comando é o caminho de volta (pedido, 31/12, no lugar do "← Todos
 * os projetos"): no hover ou no foco, ele só vira para trás (a dica saiu,
 * 31/12). O nome "Voltar" fica para o leitor de tela.
 */
function SetaVoltar({ rotulos }: Pick<PropsPagina, "rotulos">) {
  return (
    <Link
      href="/projetos"
      aria-label={rotulos.voltarCurto}
      className="group/voltar -m-2 rounded-md p-2 font-mono text-sm text-vinho-claro"
    >
      <span
        aria-hidden
        className="inline-block transition-transform duration-500 ease-spring group-hover/voltar:rotate-180 group-focus-visible/voltar:rotate-180 motion-reduce:transition-none"
      >
        ❯
      </span>
    </Link>
  )
}

/**
 * O topo, com o código no fecho da ficha e só o "ver no ar". Compacto
 * (pedido, 31/12): o topo e a mídia cabem juntos na primeira tela, sem
 * rolar; o resumo desceu para xl, a stack da ficha corre em linha e a
 * mídia fica logo embaixo. Na abertura, tudo sobe e entra em foco em
 * cascata (31/12): comando, nome, resumo, botão e a ficha ao lado.
 */
function Topo({ projeto, rotulos }: Omit<PropsPagina, "idioma">) {
  return (
    <header className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-8">
        <div className="flex flex-col gap-4">
          <Surgir className="flex items-baseline gap-2">
            <SetaVoltar rotulos={rotulos} />
            <Comando semSeta texto={`cd projetos/${projeto.slug}`} />
          </Surgir>
          <Surgir atraso={0.08}>
            {/* Nome longo quebra em duas linhas: um tamanho abaixo, para o
                topo e a mídia ainda caberem na primeira tela. */}
            <h1
              className={cn(
                "text-6xl font-semibold tracking-tighter text-balance md:text-8xl",
                projeto.nome.length > 12 ? "lg:text-8xl" : "lg:text-9xl",
              )}
            >
              {projeto.nome}
            </h1>
          </Surgir>
        </div>
        <Surgir atraso={0.18}>
          <p className="max-w-2xl text-lg leading-snug text-pretty text-muted-foreground md:text-xl">
            {projeto.resumo}
          </p>
        </Surgir>
        {projeto.links.demo ? (
          <Surgir atraso={0.26}>
            <a
              href={projeto.links.demo}
              target="_blank"
              rel="noreferrer"
              className="w-fit rounded-full bg-vinho px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-vinho-claro"
            >
              {rotulos.verNoAr} ↗
            </a>
          </Surgir>
        ) : null}
      </div>
      <Surgir atraso={0.3} className="lg:col-span-4 lg:self-end">
        <FichaTecnica projeto={projeto} rotulos={rotulos}>
          <LinhaCodigo projeto={projeto} rotulos={rotulos} />
        </FichaTecnica>
      </Surgir>
    </header>
  )
}

export function PaginaProjeto(props: PropsPagina) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      {/* O topo e a mídia juntos, mais perto: cabem na primeira tela. */}
      <div className="flex flex-col gap-10 lg:gap-12">
        <Topo projeto={projeto} rotulos={rotulos} />
        <Midia {...props} />
      </div>
      <Historia projeto={projeto} />
      <Destaques {...props} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos {...props} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
