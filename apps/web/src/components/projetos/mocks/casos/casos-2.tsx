"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 2, "um por vez" (31/12, escolhido): na rima dos destaques 8, um
 * caso por vez. À esquerda, a foto do caso numa moldura (com vídeo, ele
 * roda mudo no lugar dela); à direita, o número do caso em Anton girando
 * como o odômetro e, embaixo, data, título, resumo e números. Sem prender
 * a rolagem (pedido, 31/12): quem passa é o menu ao lado do rótulo, com as
 * setas em traço (as da mídia) e um traço por caso, que leva direto a ele;
 * as setas do teclado também passam, e o foco do Tab mostra o caso focado.
 * Clicar na foto ou no texto abre o caso. Sem movimento, troca sem animar;
 * em máquina fraca, também sem desfoque e sem vídeo.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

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

const nadaMuda = () => () => {}

/** Sem movimento ou em máquina fraca: sem desfoque e sem vídeo. */
function useCalmo() {
  return useSyncExternalStore(
    nadaMuda,
    () => maquinaLeve() || matchMedia(PARADO).matches,
    () => true,
  )
}

/** A seta em traço, como as da mídia; acende no hover. */
const SETA =
  "flex h-11 items-center justify-center px-2 text-foreground/60 transition-[color,translate] duration-300 ease-out-expo hover:text-foreground lg:h-9"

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
      <span className={cn("flex", grande ? "text-9xl" : "text-5xl")}>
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

/**
 * O menu: seta, um traço por caso (o da vez cresce e acende; clicar leva
 * direto a ele) e seta. As setas dão a volta nas pontas.
 */
function Menu(props: {
  ativo: number
  ir: (i: number) => void
  rotulos: PropsMock["rotulos"]
  total: number
}) {
  const { ativo, ir, rotulos, total } = props
  return (
    <nav aria-label={rotulos.casos} className="flex items-center gap-1">
      <button
        type="button"
        aria-label={rotulos.midia.anterior}
        onClick={() => ir(ativo - 1)}
        className={cn(SETA, "hover:-translate-x-0.5")}
      >
        <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
      </button>
      {Array.from({ length: total }, (_, i) => (
        <button
          key={i}
          type="button"
          aria-label={`${rotulos.casos} ${i + 1}`}
          aria-current={i === ativo || undefined}
          onClick={() => ir(i)}
          className="group/marca flex h-9 items-center px-0.5"
        >
          <span
            className={cn(
              "h-0.5 rounded-full transition-all duration-500 ease-out-expo motion-reduce:transition-none",
              i === ativo
                ? "w-10 bg-vinho-claro luz-vinho-fraca"
                : "w-3 bg-border group-hover/marca:bg-muted-foreground",
            )}
          />
        </button>
      ))}
      <button
        type="button"
        aria-label={rotulos.midia.proxima}
        onClick={() => ir(ativo + 1)}
        className={cn(SETA, "hover:translate-x-0.5")}
      >
        <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
      </button>
    </nav>
  )
}

interface PropsCaso {
  aoFocar: () => void
  calmo: boolean
  caso: CasoCartao
  ler: string
  /** Distância até o caso da vez: 0 é ele, negativo já passou. */
  posicao: number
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
      className="relative block min-h-64 flex-1 rounded-3xl border border-border bg-card p-1.5 lg:col-span-5 lg:h-full"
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
      className="group/texto flex flex-col gap-3 outline-none lg:col-span-7 lg:gap-5 lg:self-end"
    >
      <span className="font-mono text-xs text-vinho-claro uppercase">
        ❯ {caso.data}
      </span>
      <span className="text-2xl font-semibold tracking-tight text-balance transition-colors group-hover/texto:text-vinho-claro group-focus-visible/texto:text-vinho-claro md:text-4xl lg:text-5xl">
        {caso.titulo}
      </span>
      <span className="line-clamp-2 text-pretty text-muted-foreground lg:text-xl">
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
 * embaixo. Cada um com a sua foto, que absorve a diferença de altura dos
 * textos (a pilha tem a altura do maior).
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
  ir: (i: number) => void
  ler: string
}) {
  const { ativo, casos, ir } = props
  return (
    <div className="grid lg:h-[min(34rem,68svh)]">
      {casos.map((caso, i) => (
        <Caso
          key={caso.slug}
          aoFocar={() => {
            if (i !== ativo) ir(i)
          }}
          calmo={props.calmo}
          caso={caso}
          ler={props.ler}
          posicao={i - ativo}
        />
      ))}
      {casos.length > 1 ? (
        <div className="pointer-events-none col-start-1 row-start-1 hidden lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="col-span-7 col-start-6 self-start">
            <Contador grande ativo={ativo} total={casos.length} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

/**
 * O caso da vez e o passo (dá a volta nas pontas). As setas do teclado
 * passam com o foco em qualquer lugar da seção.
 */
function useVez(total: number) {
  const secao = useRef<HTMLElement>(null)
  const [ativo, setAtivo] = useState(0)
  const ir = (i: number) => setAtivo((i + total) % total)
  useEffect(() => {
    const el = secao.current
    if (!el || total < 2) return
    const tecla = (e: KeyboardEvent) => {
      const passo = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[
        e.key as "ArrowLeft"
      ]
      if (!passo) return
      e.preventDefault()
      setAtivo((a) => (a + passo + total) % total)
    }
    el.addEventListener("keydown", tecla)
    return () => el.removeEventListener("keydown", tecla)
  }, [total])
  return { ativo, ir, secao }
}

export function Casos2({ projeto, rotulos }: PropsMock) {
  const casos = projeto.casos
  const total = casos.length
  const { ativo, ir, secao } = useVez(total)
  const calmo = useCalmo()
  if (total === 0) return null
  return (
    <section
      ref={secao}
      className="flex flex-col gap-5 border-t border-border pt-10 lg:gap-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className={ROTULO}>{rotulos.casos}</h2>
        {total > 1 ? (
          <div className="flex items-center gap-4">
            <span className="lg:hidden">
              <Contador ativo={ativo} total={total} />
            </span>
            <Menu ativo={ativo} ir={ir} rotulos={rotulos} total={total} />
          </div>
        ) : null}
      </div>
      <Pilha
        ativo={ativo}
        calmo={calmo}
        casos={casos}
        ir={ir}
        ler={rotulos.ler}
      />
    </section>
  )
}
