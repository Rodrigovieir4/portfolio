"use client"

import { motion, useReducedMotion } from "motion/react"
import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react"

import { type CasoCartao, CartaoCaso } from "@/components/casos/cartao-caso"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { FaixaStack, Numeros, Secao, Topo } from "./mock-cinema"
import { type PropsMock, Ficha, Proximo, ROTULO, Surgir } from "./partes"

/*
 * Mock 4, "leitura", derivado do cinema (mock 1) na linha "minimalismo,
 * mas tudo bem trabalhado" (30/12). Topo, mídia, faixa da stack, números e
 * próximo são os do cinema. Mudam três partes:
 * - história: o primeiro parágrafo vira texto de abertura, grande e na
 *   largura toda; embaixo, papel e cliente no trilho da esquerda e o resto
 *   em duas colunas de leitura;
 * - destaques: acende só o que está no meio da tela, com o ❯ do prompt
 *   apontando a linha; os outros ficam apagados (sem movimento, todos
 *   acesos);
 * - casos: uma fileira que rola de lado e sangra até a borda da tela, com
 *   as pontas sumindo no fundo e um fio embaixo com o laser marcando onde
 *   se está.
 */

/** O meio da tela, onde o destaque acende. */
const ZONA = "-45% 0px -45% 0px"

/**
 * Abertura grande na largura toda; ficha e o resto em colunas embaixo. Sem
 * a ficha (`ficha={false}`, quando ela já está no topo), o resto ocupa a
 * largura toda, alinhado à abertura, sem recuo à esquerda (31/12).
 */
export function Historia({
  ficha = true,
  projeto,
  rotulos,
}: Omit<PropsMock, "idioma"> & { ficha?: boolean }) {
  const [abertura, ...resto] = projeto.descricao
  return (
    <section className="flex flex-col gap-12 border-t border-border pt-10 md:gap-16">
      <Surgir>
        <p className="max-w-6xl text-2xl leading-8 tracking-tight text-balance sm:text-3xl sm:leading-9 md:text-4xl md:leading-11 xl:text-5xl xl:leading-14">
          {abertura}
        </p>
      </Surgir>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {ficha ? (
          <Ficha
            className="grid grid-cols-2 gap-x-8 lg:col-span-3 lg:flex"
            projeto={projeto}
            rotulos={rotulos}
            stack={false}
          />
        ) : null}
        {resto.length > 0 ? (
          <Surgir
            atraso={0.1}
            className={
              ficha ? "lg:col-span-9 lg:col-start-4" : "lg:col-span-12"
            }
          >
            {/* Um Surgir só: transformar um bloco partido em colunas falha. */}
            <div className="columns-1 space-y-6 gap-x-12 text-lg leading-relaxed text-muted-foreground md:columns-2">
              {resto.map((paragrafo) => (
                <p key={paragrafo} className="text-pretty">
                  {paragrafo}
                </p>
              ))}
            </div>
          </Surgir>
        ) : null}
      </div>
    </section>
  )
}

/** Um destaque; acende quando passa pelo meio da tela. */
function Destaque({
  acender,
  acesa,
  i,
  item,
}: {
  acender: (i: number) => void
  acesa: boolean
  i: number
  item: string
}) {
  return (
    <motion.li
      onViewportEnter={() => acender(i)}
      viewport={{ margin: ZONA }}
      className="group grid grid-cols-[3.5rem_1fr] items-baseline py-6 first:pt-0 last:pb-0"
    >
      <span
        className={cn(
          "flex gap-2 font-mono text-xs transition-colors duration-700 ease-out-expo",
          acesa ? "text-vinho-claro" : "text-muted-foreground/50",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "transition-[opacity,translate] duration-500 ease-out-expo",
            acesa ? "opacity-100" : "-translate-x-1.5 opacity-0",
          )}
        >
          ❯
        </span>
        {String(i + 1).padStart(2, "0")}
      </span>
      <span
        className={cn(
          "text-xl leading-snug tracking-tight text-pretty transition-opacity duration-700 ease-out-expo md:text-2xl",
          !acesa && "opacity-30 group-hover:opacity-100",
        )}
      >
        {item}
      </span>
    </motion.li>
  )
}

/** Os destaques em lista; só o do meio da tela fica aceso. */
export function Destaques({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const [ativo, setAtivo] = useState(0)
  const parado = useReducedMotion()
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.destaques}</h2>}>
      <ol className="flex flex-col divide-y divide-border">
        {projeto.destaques.map((item, i) => (
          <Destaque
            key={item}
            acender={setAtivo}
            acesa={parado === true || ativo === i}
            i={i}
            item={item}
          />
        ))}
      </ol>
    </Secao>
  )
}

/**
 * Arrastar a fileira com o mouse (no toque e no trackpad a rolagem já é
 * nativa). Só vira arrasto depois de 6 px, para o clique no cartão valer.
 */
function useArrastar() {
  const de = useRef<{ left: number; x: number } | null>(null)
  const arrastou = useRef(false)
  const soltar = (e: PointerEvent<HTMLUListElement>) => {
    const el = e.currentTarget
    de.current = null
    delete el.dataset.arrastando
  }
  return {
    onClickCapture: (e: MouseEvent) => {
      if (!arrastou.current) return
      e.preventDefault()
      e.stopPropagation()
    },
    onDragStart: (e: MouseEvent) => e.preventDefault(),
    onPointerCancel: soltar,
    onPointerDown: (e: PointerEvent<HTMLUListElement>) => {
      arrastou.current = false
      if (e.pointerType !== "mouse" || e.button !== 0) return
      de.current = { left: e.currentTarget.scrollLeft, x: e.clientX }
    },
    onPointerMove: (e: PointerEvent<HTMLUListElement>) => {
      const { currentTarget: el } = e
      const inicio = de.current
      if (!inicio || e.buttons !== 1) return
      const dx = e.clientX - inicio.x
      if (!arrastou.current && Math.abs(dx) < 6) return
      if (!arrastou.current) {
        arrastou.current = true
        el.setPointerCapture(e.pointerId)
        el.dataset.arrastando = ""
      }
      el.scrollLeft = inicio.left - dx
    },
    onPointerUp: soltar,
  }
}

/**
 * O laser no fio embaixo da fileira: largo como a parte à vista, andando
 * com a rolagem. Escrito direto no estilo, sem render a cada quadro.
 */
function useFio() {
  const trilho = useRef<HTMLUListElement>(null)
  const fio = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = trilho.current
    const laser = fio.current
    if (!el || !laser?.parentElement) return
    const pista = laser.parentElement
    const medir = () => {
      const vista = el.clientWidth / el.scrollWidth
      const resto = el.scrollWidth - el.clientWidth
      const feito = resto > 0 ? el.scrollLeft / resto : 0
      // Tudo cabe na tela: não há para onde rolar, o fio sai.
      pista.hidden = vista >= 1
      laser.style.width = `${vista * 100}%`
      laser.style.transform = `translateX(${feito * (1 / vista - 1) * 100}%)`
    }
    medir()
    el.addEventListener("scroll", medir, { passive: true })
    const tamanho = new ResizeObserver(medir)
    tamanho.observe(el)
    return () => {
      el.removeEventListener("scroll", medir)
      tamanho.disconnect()
    }
  }, [])
  return { fio, trilho }
}

/**
 * A fileira: sai do container até a borda da tela (a margem vem do
 * `@container` da seção), com o primeiro cartão alinhado ao texto e as
 * pontas sumindo no fundo.
 */
function Trilho({ casos, ler }: { casos: CasoCartao[]; ler: string }) {
  const { fio, trilho } = useFio()
  const arrastar = useArrastar()
  return (
    <div className="flex flex-col gap-8">
      <ul
        ref={trilho}
        {...arrastar}
        // No Tab, o cartão focado vai para o começo, alinhado ao texto: com
        // o snap, "o mais perto" voltaria para a ponta apagada.
        onFocus={(e) => {
          if (e.target.matches(":focus-visible"))
            e.target.scrollIntoView({ block: "nearest", inline: "start" })
        }}
        data-lenis-prevent-horizontal
        className="relative left-1/2 -my-1 flex w-screen -translate-x-1/2 snap-x snap-mandatory scroll-px-(--margem) [scrollbar-width:none] overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_var(--margem),black_calc(100%-var(--margem)),transparent)] py-1 [--margem:max(1rem,calc(50vw-50cqw))] before:w-(--margem) before:shrink-0 after:w-(--margem) after:shrink-0 data-arrastando:cursor-grabbing data-arrastando:snap-none data-arrastando:scroll-auto data-arrastando:select-none motion-safe:scroll-smooth"
      >
        {casos.map((caso) => (
          <li
            key={caso.slug}
            className="shrink-0 snap-start pe-4 last:pe-0 md:pe-5"
          >
            <CartaoCaso
              caso={caso}
              className="aspect-4/5 w-72 md:w-80"
              ler={ler}
              tamanhos="(min-width: 768px) 20rem, 18rem"
            />
          </li>
        ))}
      </ul>
      <div aria-hidden className="h-px bg-border">
        <span ref={fio} className="block h-px bg-vinho-claro luz-vinho-fraca" />
      </div>
    </div>
  )
}

/** Os casos numa fileira que rola de lado, sob o rótulo em mono. */
function Casos({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.casos.length === 0) return null
  return (
    <section className="@container flex flex-col gap-8 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <Trilho casos={projeto.casos} ler={rotulos.ler} />
    </section>
  )
}

export function MockCinema4({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <div className="flex flex-col gap-10">
        <Surgir>
          <MidiaProjeto
            capa={projeto.capa}
            fotos={projeto.fotos}
            idioma={idioma}
            nome={projeto.nome}
            rotulos={rotulos.midia}
            video={projeto.video}
          />
        </Surgir>
        <FaixaStack stack={projeto.stack} />
      </div>
      <Historia projeto={projeto} rotulos={rotulos} />
      <Destaques projeto={projeto} rotulos={rotulos} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
