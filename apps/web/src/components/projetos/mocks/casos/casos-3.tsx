"use client"

import { type FocusEvent, useState } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * Casos 3, "manchetes" (31/12): os títulos dos casos correm como um
 * parágrafo só, grande, cada título um link, separados pelo número do caso
 * em mono vinho, alto como um expoente. No hover ou no foco de um título,
 * ele fica na frente, os outros apagam e um fio laser corre sob ele (linha
 * a linha, quando ele quebra). Embaixo do parágrafo, uma linha de altura
 * fixa mostra a data, o primeiro número em Anton e o rótulo dele: a do
 * último título visto, e a do primeiro antes de qualquer um, para nunca
 * ficar vazia. Sem foto. Sem movimento, troca sem animar.
 */

const doisDigitos = (n: number) => String(n).padStart(2, "0")

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

interface PropsManchete {
  aoVer: () => void
  /** Outro título está em foco: este apaga. */
  apagado: boolean
  caso: CasoCartao
  numero: number
  /** Este está em foco: na frente, com o laser embaixo. */
  aceso: boolean
}

/**
 * Um título no parágrafo. O número vai colado à primeira palavra, para
 * nunca ficar sozinho no fim de uma linha.
 */
function Manchete({ aceso, aoVer, apagado, caso, numero }: PropsManchete) {
  const [primeira = "", ...resto] = caso.titulo.split(" ")
  return (
    <Link
      href={linkCaso(caso.slug)}
      onPointerEnter={aoVer}
      onFocus={aoVer}
      className={cn(
        "bg-linear-to-r from-vinho to-vinho-claro bg-size-[0%_2px] bg-bottom-left bg-no-repeat transition-[background-size,color] duration-700 ease-out-expo outline-none motion-reduce:transition-none",
        aceso && "bg-size-[100%_2px]",
        apagado ? "text-muted-foreground/30" : "text-foreground",
      )}
    >
      <span className="whitespace-nowrap">
        <span
          aria-hidden
          className={cn(
            "mr-1 align-text-top font-mono text-xs font-normal tracking-normal text-vinho-claro transition-opacity duration-500 md:mr-1.5 md:text-sm",
            apagado && "opacity-40",
          )}
        >
          {doisDigitos(numero)}
        </span>
        {primeira}
      </span>
      {resto.length > 0 ? ` ${resto.join(" ")}` : null}
    </Link>
  )
}

/** Data, o primeiro número em Anton e o rótulo dele, e o "ler". */
function Linha({ caso, ler }: { caso: CasoCartao; ler: string }) {
  const metrica = caso.metricas[0]
  return (
    <>
      <span className="font-mono text-xs text-vinho-claro uppercase">
        ❯ {caso.data}
      </span>
      {metrica ? (
        <span className="order-last flex min-w-0 basis-full items-baseline gap-3 md:order-none md:basis-auto">
          <span className="font-numeros text-4xl leading-none md:text-5xl">
            {metrica.valor}
          </span>
          <span className="line-clamp-2 text-sm text-muted-foreground">
            {metrica.rotulo}
          </span>
        </span>
      ) : null}
      <span className="ml-auto font-mono text-xs text-muted-foreground transition-colors group-hover:text-foreground">
        {ler} →
      </span>
    </>
  )
}

/**
 * A linha de detalhe: todas empilhadas no mesmo lugar, para a altura não
 * pular; a do caso visto aparece. Clicar nela abre o caso (o teclado já
 * chega pelo título, então ela fica fora do Tab).
 */
function Detalhe(props: { casos: CasoCartao[]; ler: string; visto: number }) {
  return (
    <div className="grid border-t border-border pt-6">
      {props.casos.map((caso, i) => (
        <Link
          key={caso.slug}
          href={linkCaso(caso.slug)}
          tabIndex={-1}
          aria-hidden
          className={cn(
            "group col-start-1 row-start-1 flex flex-wrap items-baseline gap-x-6 gap-y-3 transition-[translate,opacity] duration-500 ease-out-expo motion-reduce:transition-none",
            i === props.visto
              ? "opacity-100"
              : "pointer-events-none translate-y-2 opacity-0",
          )}
        >
          <Linha caso={caso} ler={props.ler} />
        </Link>
      ))}
    </div>
  )
}

export function Casos3({ projeto, rotulos }: PropsMock) {
  const casos = projeto.casos
  const [foco, setFoco] = useState<null | number>(null)
  const [visto, setVisto] = useState(0)
  if (casos.length === 0) return null
  const ver = (i: number) => {
    setFoco(i)
    setVisto(i)
  }
  const sair = (evento: FocusEvent<HTMLElement>) => {
    if (!evento.currentTarget.contains(evento.relatedTarget)) setFoco(null)
  }
  return (
    <section className="flex flex-col gap-10 border-t border-border pt-10 md:gap-14">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <Surgir>
        <p
          onPointerLeave={() => setFoco(null)}
          onBlur={sair}
          className="text-3xl leading-tight font-semibold tracking-tighter text-pretty md:text-5xl"
        >
          {casos.map((caso, i) => (
            <span key={caso.slug} className="mr-2 md:mr-4">
              <Manchete
                aceso={foco === i}
                aoVer={() => ver(i)}
                apagado={foco !== null && foco !== i}
                caso={caso}
                numero={i + 1}
              />
              {i < casos.length - 1 ? " " : null}
            </span>
          ))}
        </p>
      </Surgir>
      <Surgir atraso={0.15}>
        <Detalhe casos={casos} ler={rotulos.ler} visto={visto} />
      </Surgir>
    </section>
  )
}
