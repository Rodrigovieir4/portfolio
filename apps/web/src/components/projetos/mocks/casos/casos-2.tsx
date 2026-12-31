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
 * caso por vez. À esquerda, a foto do caso numa moldura parada, que só
 * troca a imagem (com vídeo, ele roda mudo no lugar dela); à direita, o
 * texto, que passa, e o número do caso em Anton girando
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

/**
 * A moldura da foto fica parada (pedido, 31/12: "a foto fixa, não rolando
 * e passando"): só a imagem troca no lugar, num esmaecer. Prints em pé
 * ficam presos no canto de cima, onde está o título da tela. Com vídeo, ele
 * roda mudo no lugar da foto do caso da vez.
 */
function Foto(props: { ativo: number; calmo: boolean; casos: CasoCartao[] }) {
  const { ativo, calmo, casos } = props
  const vez = casos[ativo]
  if (!vez) return null
  return (
    <Link
      href={linkCaso(vez.slug)}
      tabIndex={-1}
      aria-hidden
      className="relative block h-72 shrink-0 rounded-3xl border border-border bg-card p-1.5 sm:h-96 lg:col-span-5 lg:h-full"
    >
      <span className="relative block size-full overflow-hidden rounded-2xl bg-background">
        {casos.map((caso, i) =>
          caso.foto ? (
            <Image
              key={caso.slug}
              src={caso.foto}
              alt=""
              fill
              sizes="(min-width: 1024px) 60rem, 150vw"
              className={cn(
                "object-cover object-left-top transition-opacity duration-700 ease-out-expo motion-reduce:transition-none",
                i === ativo ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null,
        )}
        {vez.video && !calmo ? (
          <video
            key={vez.slug}
            src={vez.video}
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
function Texto(props: { aoFocar: () => void; caso: CasoCartao; ler: string }) {
  const { aoFocar, caso, ler } = props
  return (
    <Link
      href={linkCaso(caso.slug)}
      onFocus={aoFocar}
      className="group/texto flex flex-col gap-3 outline-none lg:gap-5"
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

interface PropsPilha {
  ativo: number
  calmo: boolean
  casos: CasoCartao[]
  ir: (i: number) => void
  ler: string
}

/**
 * Os textos empilhados no mesmo lugar: o da vez aparece; os que passaram
 * saem por cima, os próximos esperam embaixo. Por cima, no alto da coluna,
 * o contador (computador).
 */
function Textos({ ativo, calmo, casos, ir, ler }: PropsPilha) {
  return (
    <div className="grid lg:col-span-7">
      {casos.map((caso, i) => (
        <div
          key={caso.slug}
          className={cn(
            "col-start-1 row-start-1 flex flex-col transition-[translate,opacity,filter] duration-700 ease-out-expo motion-reduce:transition-none lg:justify-end",
            i === ativo ? "opacity-100" : "pointer-events-none opacity-0",
            i !== ativo && !calmo && "blur-sm",
            i < ativo && "-translate-y-6",
            i > ativo && "translate-y-6",
          )}
        >
          <Texto
            aoFocar={() => {
              if (i !== ativo) ir(i)
            }}
            caso={caso}
            ler={ler}
          />
        </div>
      ))}
      {casos.length > 1 ? (
        <div className="pointer-events-none col-start-1 row-start-1 hidden self-start lg:block">
          <Contador grande ativo={ativo} total={casos.length} />
        </div>
      ) : null}
    </div>
  )
}

/** A foto parada à esquerda e os textos que passam à direita. */
function Pilha(props: PropsPilha) {
  return (
    <div className="group/caso flex flex-col gap-5 lg:grid lg:h-[min(34rem,68svh)] lg:grid-cols-12 lg:gap-12">
      <Foto ativo={props.ativo} calmo={props.calmo} casos={props.casos} />
      <Textos {...props} />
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
