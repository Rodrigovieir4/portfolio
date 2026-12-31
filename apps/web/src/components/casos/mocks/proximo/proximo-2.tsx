"use client"

import gsap from "gsap"
import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import { doisDigitos, linkCaso, SetaMacica, useCalmo } from "./comum"

/*
 * Próximo, variante 2: "índice". O fim da página é uma lista de títulos
 * grandes entre fios: próximo caso, caso anterior e todos os casos. Com o
 * mouse numa linha, a tela daquele caso aparece e segue o cursor, os outros
 * títulos apagam e a seta da linha deita. A linha de todos os casos traz
 * o total. No tablet, sem movimento ou em máquina fraca, a tela fica
 * parada, pequena, na ponta de cada linha; no celular, só o título.
 */

interface Item {
  foto?: string
  href: "/casos" | ReturnType<typeof linkCaso>
  lado: string
  titulo: string
}

const deCaso = (caso: CasoCartao, lado: string): Item => ({
  foto: caso.foto,
  href: linkCaso(caso.slug),
  lado,
  titulo: caso.titulo,
})

/**
 * A tela que segue o mouse dentro da lista (gsap.quickTo). Ao entrar, ela
 * pula para o cursor, em vez de vir deslizando do canto.
 */
function useSeguir(calmo: boolean) {
  const area = useRef<HTMLElement>(null)
  const tela = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = area.current
    const caixa = tela.current
    if (!el || !caixa) return
    const x = gsap.quickTo(caixa, "x", { duration: 0.6, ease: "power3" })
    const y = gsap.quickTo(caixa, "y", { duration: 0.6, ease: "power3" })
    const ponto = (e: PointerEvent) => {
      const caixaArea = el.getBoundingClientRect()
      return { x: e.clientX - caixaArea.left, y: e.clientY - caixaArea.top }
    }
    const mover = (e: PointerEvent) => {
      const alvo = ponto(e)
      x(alvo.x)
      y(alvo.y)
    }
    const entrar = (e: PointerEvent) => {
      const alvo = ponto(e)
      x(alvo.x, alvo.x)
      y(alvo.y, alvo.y)
    }
    el.addEventListener("pointerenter", entrar)
    el.addEventListener("pointermove", mover)
    return () => {
      el.removeEventListener("pointerenter", entrar)
      el.removeEventListener("pointermove", mover)
    }
  }, [calmo])
  return { area, tela }
}

function Tela(props: {
  ativo: null | number
  itens: Item[]
  tela: RefObject<HTMLDivElement | null>
}) {
  const { ativo, itens, tela } = props
  const acesa = ativo !== null && Boolean(itens[ativo]?.foto)
  return (
    <div
      ref={tela}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-10 hidden md:pointer-fine:block"
    >
      <div
        className={cn(
          "relative aspect-16/10 w-80 translate-x-8 -translate-y-1/2 overflow-hidden rounded-xl border border-border bg-card shadow-2xl transition-[opacity,scale,filter] duration-500 ease-out-expo",
          acesa
            ? "scale-100 opacity-100 blur-none"
            : "scale-90 opacity-0 blur-sm",
        )}
      >
        {itens.map((item, i) =>
          item.foto ? (
            <Image
              key={item.titulo}
              src={item.foto}
              alt=""
              fill
              sizes="20rem"
              className={cn(
                "object-cover object-left-top transition-opacity duration-300",
                i === ativo ? "opacity-100" : "opacity-0",
              )}
            />
          ) : null,
        )}
      </div>
    </div>
  )
}

/** A miniatura parada na ponta da linha (celular, ou sem movimento). */
function Miniatura({ calmo, foto }: { calmo: boolean; foto?: string }) {
  if (!foto) return null
  return (
    <span
      aria-hidden
      className={cn(
        "relative hidden aspect-16/10 w-20 shrink-0 overflow-hidden rounded-md border border-border sm:block md:w-28",
        !calmo && "md:pointer-fine:hidden",
      )}
    >
      <Image
        src={foto}
        alt=""
        fill
        sizes="7rem"
        className="object-cover object-left-top"
      />
    </span>
  )
}

function Linha(props: {
  aoEntrar: () => void
  aoSair: () => void
  calmo: boolean
  item: Item
}) {
  const { aoEntrar, aoSair, calmo, item } = props
  return (
    <li>
      <Link
        href={item.href}
        onPointerEnter={aoEntrar}
        onPointerLeave={aoSair}
        className="group grid grid-cols-12 items-center gap-x-4 gap-y-3 border-t border-border py-7 transition-opacity duration-500 group-has-[a:focus-visible]/lista:opacity-40 group-has-[a:hover]/lista:opacity-40 hover:opacity-100 focus-visible:opacity-100 md:py-9"
      >
        <span className={cn(ROTULO, "col-span-12 md:col-span-3")}>
          {item.lado}
        </span>
        <span className="col-span-10 text-2xl font-semibold tracking-tight text-balance transition-[translate] duration-500 ease-out-expo group-hover:translate-x-2 group-focus-visible:translate-x-2 md:col-span-7 md:text-5xl">
          {item.titulo}
        </span>
        <span className="col-span-2 flex items-center justify-end gap-6 text-3xl md:text-5xl">
          <Miniatura calmo={calmo} foto={item.foto} />
          <SetaMacica />
        </span>
      </Link>
    </li>
  )
}

export function Proximo2({ caso, rotulos }: PropsMock) {
  const { anterior, proximo } = caso.vizinhos
  const itens = [
    proximo ? deCaso(proximo, rotulos.proximo) : null,
    anterior ? deCaso(anterior, rotulos.anterior) : null,
    {
      href: "/casos" as const,
      lado: doisDigitos(caso.total),
      titulo: rotulos.voltar,
    },
  ].filter((item): item is Item => item !== null)
  const [ativo, setAtivo] = useState<null | number>(null)
  const calmo = useCalmo()
  const { area, tela } = useSeguir(calmo)
  return (
    <nav
      ref={area}
      aria-label={`${rotulos.anterior} / ${rotulos.proximo}`}
      className="relative"
    >
      <ul className="group/lista border-b border-border">
        {itens.map((item, i) => (
          <Linha
            key={item.titulo}
            aoEntrar={() => setAtivo(i)}
            aoSair={() => setAtivo(null)}
            calmo={calmo}
            item={item}
          />
        ))}
      </ul>
      {calmo ? null : <Tela ativo={ativo} itens={itens} tela={tela} />}
    </nav>
  )
}
