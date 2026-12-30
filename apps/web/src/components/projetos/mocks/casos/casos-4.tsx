"use client"

import Image from "next/image"
import {
  type MouseEvent,
  type PointerEvent,
  useId,
  useRef,
  useState,
} from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO, Surgir } from "../partes"

/*
 * Casos 4, "sanfona" (30/12): uma linha mínima por caso (número, título e
 * data) que abre e mostra o resumo, os números, o "ler" e a foto do caso no
 * tamanho natural dela (tela de celular em pé, site deitado). Abre uma de
 * cada vez: no computador com o mouse parado um instante em cima, no
 * celular com o toque e pelo teclado no botão. Aberta, a linha ganha o fio
 * de laser à esquerda e o ❯ vira para baixo. A primeira começa aberta. O
 * painel tem altura mínima igual em todas: quando uma fecha e a de baixo
 * abre, o cursor continua dentro da nova (a lista não pula).
 */

/** Tempo com o mouse parado em cima antes de abrir (passar não abre). */
const INTENCAO = 140

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/**
 * Segura o botão tocado no lugar enquanto os painéis animam: a linha que
 * fecha em cima puxaria tudo para cima e o botão sumiria da tela. Só
 * compensa o que a página mudou (a rolagem de quem rola continua valendo).
 */
function segurar(botao: HTMLElement) {
  const area = areaDeRolagem() ?? document.documentElement
  const posicao = () => botao.getBoundingClientRect().top + area.scrollTop
  let antes = posicao()
  const fim = performance.now() + 900
  const passo = () => {
    area.scrollTop += posicao() - antes
    antes = posicao()
    if (performance.now() < fim) requestAnimationFrame(passo)
  }
  requestAnimationFrame(passo)
}

/** Qual linha está aberta e como cada gesto mexe nela. */
function useSanfona() {
  const [aberto, setAberto] = useState<null | number>(0)
  const espera = useRef<number | undefined>(undefined)
  const ponteiro = useRef("")
  const entrar = (e: PointerEvent<HTMLElement>, i: number) => {
    if (e.pointerType !== "mouse") return
    window.clearTimeout(espera.current)
    espera.current = window.setTimeout(() => setAberto(i), INTENCAO)
  }
  const sair = () => window.clearTimeout(espera.current)
  // Com o mouse, o clique só abre (o hover já pode ter aberto); no toque e
  // no teclado (detail 0), alterna.
  const clicar = (e: MouseEvent<HTMLElement>, i: number) => {
    window.clearTimeout(espera.current)
    const mouse = e.detail > 0 && ponteiro.current === "mouse"
    if (!mouse) segurar(e.currentTarget)
    setAberto((atual) => (mouse || atual !== i ? i : null))
  }
  const apertar = (e: PointerEvent<HTMLElement>) => {
    ponteiro.current = e.pointerType
  }
  return { aberto, apertar, clicar, entrar, sair }
}

/** Os dois primeiros números do caso, em Anton. */
function Numeros({ metricas }: { metricas: CasoCartao["metricas"] }) {
  if (metricas.length === 0) return null
  return (
    <dl className="grid max-w-md grid-cols-2 gap-6">
      {metricas.slice(0, 2).map((m) => (
        <div key={m.rotulo} className="flex flex-col-reverse justify-end gap-2">
          <dt className="font-mono text-xs text-pretty text-muted-foreground">
            {m.rotulo}
          </dt>
          <dd className="font-numeros text-4xl leading-none">{m.valor}</dd>
        </div>
      ))}
    </dl>
  )
}

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** O "ler o caso", com o laser correndo embaixo no hover. */
function Ler({ caso, ler }: { caso: CasoCartao; ler: string }) {
  return (
    <Link
      href={linkCaso(caso.slug)}
      className="group/ler relative flex w-fit items-center gap-2 pb-1.5 font-mono text-xs text-vinho-claro"
    >
      {ler}
      <span
        aria-hidden
        className="transition-transform duration-500 ease-out-expo group-hover/ler:translate-x-1.5"
      >
        →
      </span>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover/ler:scale-x-100 group-focus-visible/ler:scale-x-100"
      />
    </Link>
  )
}

/** O que a linha mostra aberta: texto à esquerda, foto à direita. */
function Painel({
  aberto,
  caso,
  ler,
}: {
  aberto: boolean
  caso: CasoCartao
  ler: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-6 pb-9 pl-12 transition-opacity duration-500 md:pb-10 md:pl-18 xl:min-h-72 xl:flex-row xl:items-start xl:justify-between xl:gap-10",
        aberto ? "opacity-100 delay-150" : "opacity-0",
      )}
    >
      <div className="flex max-w-lg flex-col gap-7">
        <p className="text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
          {caso.resumo}
        </p>
        <Numeros metricas={caso.metricas} />
        <Ler caso={caso} ler={ler} />
      </div>
      {caso.foto ? (
        <Link
          href={linkCaso(caso.slug)}
          tabIndex={-1}
          aria-hidden
          className="shrink-0"
        >
          <Image
            src={caso.foto}
            alt=""
            width={540}
            height={1200}
            sizes="(min-width: 1280px) 24rem, 80vw"
            className="block h-auto max-h-80 w-auto max-w-full rounded-xl ring-1 ring-foreground/10 xl:max-h-72 xl:max-w-sm"
          />
        </Link>
      ) : null}
    </div>
  )
}

/** O botão da linha: número, título, data e o ❯ que gira ao abrir. */
function Cabeca({
  aberto,
  caso,
  i,
}: {
  aberto: boolean
  caso: CasoCartao
  i: number
}) {
  return (
    <>
      <span
        className={cn(
          "font-mono text-xs tabular-nums transition-colors duration-500",
          aberto ? "text-vinho-claro" : "text-muted-foreground",
        )}
      >
        {doisDigitos(i + 1)}
      </span>
      <span className="flex flex-col gap-2 md:contents">
        <span className="text-2xl font-semibold tracking-tight text-balance transition-transform duration-500 ease-out-expo group-hover/linha:translate-x-1 md:text-3xl">
          {caso.titulo}
        </span>
        <span className="font-mono text-xs text-muted-foreground md:text-right">
          {caso.data}
        </span>
      </span>
      <span
        aria-hidden
        className={cn(
          "self-center font-mono text-sm transition duration-500 ease-out-expo motion-reduce:transition-none",
          aberto
            ? "rotate-90 text-vinho-claro"
            : "text-muted-foreground group-hover/linha:text-foreground",
        )}
      >
        ❯
      </span>
    </>
  )
}

/** Uma linha da sanfona: o botão e o painel que abre embaixo. */
function Linha({
  caso,
  i,
  ler,
  sanfona,
}: {
  caso: CasoCartao
  i: number
  ler: string
  sanfona: ReturnType<typeof useSanfona>
}) {
  const id = useId()
  const aberto = sanfona.aberto === i
  return (
    <li
      onPointerEnter={(e) => sanfona.entrar(e, i)}
      onPointerLeave={sanfona.sair}
      className="relative border-t border-border first:border-t-0"
    >
      <h3>
        <button
          type="button"
          data-linha
          id={`${id}-botao`}
          aria-expanded={aberto}
          aria-controls={`${id}-painel`}
          onPointerDown={sanfona.apertar}
          onClick={(e) => sanfona.clicar(e, i)}
          className="group/linha grid w-full cursor-pointer grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-3 py-6 text-left md:grid-cols-[3rem_1fr_auto_auto] md:gap-x-6 md:py-7"
        >
          <Cabeca aberto={aberto} caso={caso} i={i} />
        </button>
      </h3>
      <div
        id={`${id}-painel`}
        role="region"
        aria-labelledby={`${id}-botao`}
        inert={!aberto}
        className={cn(
          "grid transition-[grid-template-rows] duration-700 ease-out-expo motion-reduce:transition-none",
          aberto ? "linhas-abertas" : "linhas-fechadas",
        )}
      >
        <div className="overflow-hidden">
          <Painel aberto={aberto} caso={caso} ler={ler} />
        </div>
      </div>
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-0 -left-2 w-px origin-top bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo md:-left-6",
          aberto ? "scale-y-100" : "scale-y-0",
        )}
      />
    </li>
  )
}

export function Casos4({ projeto, rotulos }: PropsMock) {
  const sanfona = useSanfona()
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section
      data-mock-casos
      className="grid gap-8 border-t border-border pt-10 lg:grid-cols-12 lg:gap-12"
    >
      <h2 className={cn(ROTULO, "flex items-baseline gap-3 lg:col-span-3")}>
        {rotulos.casos}
        <span aria-hidden className="text-vinho-claro">
          {doisDigitos(casos.length)}
        </span>
      </h2>
      <Surgir className="lg:col-span-9">
        <ul className="-mt-6 border-b border-border md:-mt-7">
          {casos.map((caso, i) => (
            <Linha
              key={caso.slug}
              caso={caso}
              i={i}
              ler={rotulos.ler}
              sanfona={sanfona}
            />
          ))}
        </ul>
      </Surgir>
    </section>
  )
}
