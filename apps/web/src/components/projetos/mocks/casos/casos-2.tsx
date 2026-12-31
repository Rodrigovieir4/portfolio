"use client"

import Image from "next/image"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 2, "um por vez" (31/12), na rima dos destaques 8: a seção fica
 * presa e ocupa a tela inteira abaixo do cabeçalho, e a rolagem passa um
 * caso por vez. À esquerda, a foto do caso numa moldura que vai do título
 * ao pé da tela (com vídeo, ele roda mudo no lugar dela); à direita, o
 * número do caso em Anton girando como o odômetro, e embaixo data,
 * título, resumo e números, que sobem e dão lugar aos do próximo. Clicar
 * na foto ou no texto abre o caso; o foco do teclado rola até o caso
 * focado. No celular, a foto em cima e o texto embaixo, na mesma tela.
 * Com um caso, nada prende. Sem movimento, troca sem animar; em máquina
 * fraca, também sem desfoque e sem vídeo.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/** O cabeçalho fixo cobre o topo da área de rolagem. */
const CABECALHO = 64

const doisDigitos = (n: number) => String(n).padStart(2, "0")

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** Quanto a fita sobe para mostrar cada algarismo (literais, pelo Tailwind). */
const SUBIR = [
  "translate-y-0",
  "-translate-y-[1em]",
  "-translate-y-[2em]",
  "-translate-y-[3em]",
  "-translate-y-[4em]",
  "-translate-y-[5em]",
  "-translate-y-[6em]",
  "-translate-y-[7em]",
  "-translate-y-[8em]",
  "-translate-y-[9em]",
]

/**
 * Rolagem que a seção ganha por caso depois do primeiro: 70% de tela cada
 * (literais, pelo Tailwind). O palco tem a altura da tela, então quando
 * ele solta o próximo bloco vem logo embaixo.
 */
const CURSO = [
  "h-0",
  "h-[70svh]",
  "h-[140svh]",
  "h-[210svh]",
  "h-[280svh]",
  "h-[350svh]",
  "h-[420svh]",
  "h-[490svh]",
  "h-[560svh]",
  "h-[630svh]",
  "h-[700svh]",
  "h-[770svh]",
]

const nadaMuda = () => () => {}

/** Sem movimento ou em máquina fraca: sem desfoque e sem vídeo. */
function useCalmo() {
  return useSyncExternalStore(
    nadaMuda,
    () => maquinaLeve() || matchMedia(PARADO).matches,
    () => true,
  )
}

/** Quanto a seção rola presa (a altura dela menos a do palco). */
function curso(secao: HTMLElement, area: HTMLElement) {
  return secao.offsetHeight - (area.clientHeight - CABECALHO)
}

/**
 * O caso da vez sai de quanto o palco já andou preso (de 0 a 1), cada caso
 * com um trecho igual. `irPara` leva a rolagem ao meio do trecho de um
 * caso, para o foco do teclado mostrar o caso focado.
 */
function useDaVez(total: number) {
  const secao = useRef<HTMLElement>(null)
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const area = areaDeRolagem()
    const el = secao.current
    if (!area || !el) return
    const medir = () => {
      const andado = CABECALHO - el.getBoundingClientRect().top
      const trecho = curso(el, area)
      const feito = trecho > 0 ? andado / trecho : 0
      const vez = Math.floor(Math.min(Math.max(feito, 0), 1) * total)
      setAtivo(Math.min(total - 1, vez))
    }
    medir()
    area.addEventListener("scroll", medir, { passive: true })
    addEventListener("resize", medir)
    return () => {
      area.removeEventListener("scroll", medir)
      removeEventListener("resize", medir)
    }
  }, [total])
  const irPara = (i: number) => {
    const area = areaDeRolagem()
    const el = secao.current
    if (!area || !el || total < 2) return
    const topo = area.scrollTop + el.getBoundingClientRect().top - CABECALHO
    area.scrollTo({ top: topo + ((i + 0.5) / total) * curso(el, area) })
  }
  return { ativo, irPara, secao }
}

/** Um algarismo do odômetro: a fita de 0 a 9 corre até o valor. */
function Algarismo({ valor }: { valor: number }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <span
        className={cn(
          "flex flex-col transition-transform duration-700 ease-out-expo motion-reduce:transition-none",
          SUBIR[valor],
        )}
      >
        {SUBIR.map((_, d) => (
          <span key={d} className="h-[1em]">
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

/**
 * `01/08` em Anton: o caso da vez gira; o total, pequeno, no alto. Enorme
 * na coluna do texto (computador), menor ao lado do título (celular).
 */
function Contador(props: { ativo: number; grande?: boolean; total: number }) {
  const { ativo, grande, total } = props
  const [dezena = 0, unidade = 0] = [...doisDigitos(ativo + 1)].map(Number)
  return (
    <p aria-hidden className="flex items-start gap-2 font-numeros leading-none">
      <span
        className={cn(
          "flex",
          grande
            ? "text-9xl [@media(min-height:52rem)]:text-fluid-mega"
            : "text-5xl",
        )}
      >
        <span className="text-muted-foreground/40">
          <Algarismo valor={dezena} />
        </span>
        <Algarismo valor={unidade} />
      </span>
      <span
        className={cn("text-muted-foreground", grande ? "text-4xl" : "text-lg")}
      >
        /{doisDigitos(total)}
      </span>
    </p>
  )
}

/** Um traço por caso; o da vez cresce e acende em vinho. */
function Marcas({ ativo, total }: { ativo: number; total: number }) {
  return (
    <span aria-hidden className="flex items-center gap-1.5 pb-2">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-0.5 rounded-full transition-all duration-500 ease-out-expo motion-reduce:transition-none",
            i === ativo
              ? "w-10 bg-vinho-claro luz-vinho-fraca"
              : "w-3 bg-border",
          )}
        />
      ))}
    </span>
  )
}

interface PropsCaso {
  aoFocar: () => void
  calmo: boolean
  caso: CasoCartao
  ler: string
  /** Distância até o caso da vez: 0 é ele, negativo já passou. */
  posicao: number
  /** Caso único: sem prender nem ocupar a tela, a foto segue o texto. */
  sozinho: boolean
}

/**
 * A foto do caso numa moldura que preenche a altura. Prints em pé ficam
 * presos no canto de cima, onde está o título da tela. Com vídeo, ele roda
 * mudo no lugar dela enquanto o caso é o da vez.
 */
function Foto(props: Omit<PropsCaso, "aoFocar" | "ler">) {
  const { calmo, caso, posicao } = props
  const vez = posicao === 0
  return (
    <Link
      href={linkCaso(caso.slug)}
      tabIndex={-1}
      aria-hidden
      className={cn(
        "relative block min-h-0 flex-1 rounded-3xl border border-border bg-card p-1.5 lg:col-span-5",
        props.sozinho && "aspect-4/5 flex-none lg:aspect-auto lg:min-h-96",
      )}
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        {caso.foto ? (
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="(min-width: 1024px) 60rem, 150vw"
            className={cn(
              "object-cover object-left-top transition-[scale] duration-700 ease-out-expo motion-reduce:transition-none",
              !vez && "scale-105",
            )}
          />
        ) : null}
        {caso.video && vez && !calmo ? (
          <video
            src={caso.video}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 size-full object-cover object-left-top"
          />
        ) : null}
      </span>
      <span className="pointer-events-none absolute inset-0 borda-laser rounded-3xl opacity-0 transition-opacity duration-500 group-has-[a:focus-visible]/caso:opacity-100 group-has-[a:hover]/caso:opacity-100" />
    </Link>
  )
}

/** Os dois primeiros números do caso, em Anton, com o rótulo embaixo. */
function Numeros({ metricas }: { metricas: CasoCartao["metricas"] }) {
  return (
    <span className="flex gap-8">
      {metricas.slice(0, 2).map((m) => (
        <span key={m.rotulo} className="flex max-w-44 flex-col gap-1">
          <span className="font-numeros text-3xl leading-none lg:text-5xl">
            {m.valor}
          </span>
          <span className="line-clamp-2 text-xs text-muted-foreground">
            {m.rotulo}
          </span>
        </span>
      ))}
    </span>
  )
}

/** O texto de um caso: data, título, resumo, números e o "ler". */
function Texto(props: Omit<PropsCaso, "calmo" | "posicao">) {
  const { aoFocar, caso, ler } = props
  return (
    <Link
      href={linkCaso(caso.slug)}
      onFocus={aoFocar}
      className={cn(
        "group/texto flex flex-col gap-3 outline-none lg:col-span-7 lg:gap-5",
        props.sozinho ? "lg:self-center" : "lg:self-end",
      )}
    >
      <span className="font-mono text-xs text-vinho-claro uppercase">
        ❯ {caso.data}
      </span>
      <span className="text-2xl font-semibold tracking-tight text-balance transition-colors group-hover/texto:text-vinho-claro group-focus-visible/texto:text-vinho-claro md:text-4xl lg:text-5xl lg:[@media(min-height:52rem)]:xl:text-6xl">
        {caso.titulo}
      </span>
      <span className="line-clamp-2 text-pretty text-muted-foreground lg:text-xl lg:[@media(min-height:52rem)]:line-clamp-3">
        {caso.resumo}
      </span>
      <span className="flex items-end justify-between gap-6 border-t border-border pt-4 lg:pt-6">
        <Numeros metricas={caso.metricas} />
        <span className="shrink-0 font-mono text-xs text-muted-foreground transition-colors group-hover/texto:text-foreground">
          {ler} →
        </span>
      </span>
    </Link>
  )
}

/**
 * Um caso inteiro (foto e texto), empilhado com os outros no mesmo lugar:
 * o da vez aparece; os que passaram saem por cima, os próximos esperam
 * embaixo. Cada um com a sua foto, para a foto absorver a diferença de
 * altura dos textos no celular.
 */
function Caso(props: PropsCaso) {
  const { calmo, posicao } = props
  return (
    <div
      className={cn(
        "group/caso col-start-1 row-start-1 flex min-h-0 flex-col gap-5 transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none lg:grid lg:grid-cols-12 lg:gap-12",
        posicao === 0 ? "opacity-100" : "pointer-events-none opacity-0",
        posicao !== 0 && !calmo && "blur-sm",
        posicao < 0 && "-translate-y-6",
        posicao > 0 && "translate-y-6",
      )}
    >
      <Foto {...props} />
      <Texto {...props} />
    </div>
  )
}

/** Os casos empilhados e, por cima da coluna do texto, o contador. */
function Pilha(props: {
  ativo: number
  calmo: boolean
  casos: CasoCartao[]
  irPara: (i: number) => void
  ler: string
}) {
  const { ativo, casos, irPara } = props
  return (
    <div className="grid min-h-0 flex-1">
      {casos.map((caso, i) => (
        <Caso
          key={caso.slug}
          aoFocar={() => {
            if (i !== ativo) irPara(i)
          }}
          calmo={props.calmo}
          caso={caso}
          ler={props.ler}
          posicao={i - ativo}
          sozinho={casos.length === 1}
        />
      ))}
      {casos.length > 1 ? (
        <div className="pointer-events-none col-start-1 row-start-1 hidden lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="col-span-7 col-start-6 flex items-end justify-between gap-6 self-start">
            <Contador grande ativo={ativo} total={casos.length} />
            <Marcas ativo={ativo} total={casos.length} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

export function Casos2({ projeto, rotulos }: PropsMock) {
  const casos = projeto.casos
  const total = casos.length
  const { ativo, irPara, secao } = useDaVez(total)
  const calmo = useCalmo()
  if (total === 0) return null
  return (
    <section ref={secao}>
      <div
        className={cn(
          "flex flex-col gap-5 border-t border-border pt-10 lg:gap-8",
          total > 1 && "sticky top-16 h-[calc(100dvh-4rem)] pb-6 lg:pb-10",
        )}
      >
        <div className="flex items-end justify-between gap-6">
          <h2 className={ROTULO}>{rotulos.casos}</h2>
          {total > 1 ? (
            <span className="lg:hidden">
              <Contador ativo={ativo} total={total} />
            </span>
          ) : null}
        </div>
        <Pilha
          ativo={ativo}
          calmo={calmo}
          casos={casos}
          irPara={irPara}
          ler={rotulos.ler}
        />
      </div>
      <div aria-hidden className={CURSO[Math.min(total, CURSO.length) - 1]} />
    </section>
  )
}
