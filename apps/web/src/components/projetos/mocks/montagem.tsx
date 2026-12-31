"use client"

import { Lock } from "lucide-react"
import { useEffect, useRef } from "react"

import { Comando } from "@/components/inicio/comando"
import { decodificar } from "@/components/inicio/embaralhar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Casos2 } from "./casos/casos-2"
import { Destaques8 } from "./destaques/destaques-8"
import { Midia7 } from "./midia/midia-7"
import { Numeros } from "./mock-cinema"
import { FichaTecnica } from "./mock-cinema-3"
import { Historia } from "./mock-cinema-4"
import { type PropsMock, Surgir } from "./partes"
import { Proximo4 } from "./proximo/proximo-4"

/*
 * A página de projeto montada com as partes que o Rodrigo escolheu (30/12):
 * o topo do mock 3 (com o "código privado" decifrando no fecho da ficha),
 * a mídia 7 (vídeo e o baralho de telas), a história do 4, os destaques 8
 * (um por vez, passando com a rolagem), os números do 1, os casos 2
 * (um por vez, com menu de setas) e o próximo projeto 4 (o `cd ../` do
 * terminal, com a seta 4: maciça, deita no hover).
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
function LinhaCodigo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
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
 * os projetos"): no hover ou no foco, ele vira para trás e aparece a dica
 * "Voltar", pequena, em vidro fosco.
 */
function SetaVoltar({ rotulos }: Pick<PropsMock, "rotulos">) {
  return (
    <Link
      href="/projetos"
      aria-label={rotulos.voltarCurto}
      className="group/voltar relative -m-2 rounded-md p-2 font-mono text-sm text-vinho-claro"
    >
      <span
        aria-hidden
        className="inline-block transition-transform duration-500 ease-spring group-hover/voltar:rotate-180 group-focus-visible/voltar:rotate-180 motion-reduce:transition-none"
      >
        ❯
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-full left-0 translate-y-0.5 rounded-full border border-foreground/10 bg-foreground/5 px-2.5 py-0.5 text-xs whitespace-nowrap text-foreground/80 opacity-0 backdrop-blur-md transition-[opacity,translate] duration-300 ease-out-expo group-hover/voltar:translate-y-0 group-hover/voltar:opacity-100 group-focus-visible/voltar:translate-y-0 group-focus-visible/voltar:opacity-100 motion-reduce:transition-none"
      >
        {rotulos.voltarCurto}
      </span>
    </Link>
  )
}

/**
 * O topo do mock 3, com o código no fecho da ficha e só o "ver no ar".
 * Compacto (pedido, 31/12): o topo e a mídia cabem juntos na primeira tela,
 * sem rolar: o resumo desceu para xl, a stack da ficha corre em linha e a
 * mídia fica logo embaixo. Na abertura, tudo sobe e entra em foco em
 * cascata (31/12): comando, nome, resumo, botão e a ficha ao lado.
 */
function Topo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <header className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
      <div className="flex flex-col gap-6 lg:col-span-8">
        <div className="flex flex-col gap-4">
          <Surgir className="flex items-baseline gap-2">
            <SetaVoltar rotulos={rotulos} />
            <Comando semSeta texto={`cd projetos/${projeto.slug}`} />
          </Surgir>
          <Surgir atraso={0.08}>
            <h1 className="text-6xl font-semibold tracking-tighter text-balance md:text-8xl lg:text-9xl">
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

export function Montagem(props: PropsMock) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      {/* O topo e a mídia juntos, mais perto: cabem na primeira tela. */}
      <div className="flex flex-col gap-10 lg:gap-12">
        <Topo projeto={projeto} rotulos={rotulos} />
        <Midia7 {...props} />
      </div>
      <Historia ficha={false} projeto={projeto} rotulos={rotulos} />
      <Destaques8 {...props} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos2 {...props} />
      <Proximo4 projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
