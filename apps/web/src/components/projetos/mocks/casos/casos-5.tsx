"use client"

import Image from "next/image"
import { useState, useSyncExternalStore } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 5, "fundo que troca" (31/12): os títulos dos casos em lista grande,
 * um por linha, com fios finos entre eles. A foto do caso em hover ou foco
 * vira o ambiente da seção inteira, de borda a borda da janela: em preto e
 * branco multiplicada sobre o vinho (duotone) e bem escurecida, trocando em
 * crossfade. Em repouso fica a foto do primeiro caso, quase apagada. O
 * título aceso ganha o ❯ na frente, os números em Anton à direita (no lugar
 * da data) e o laser no fio; os outros apagam. A foto não segue o mouse:
 * ela é o fundo. Sem mouse (celular, tablet), nada de fundo: cada título
 * leva embaixo uma faixa fina da foto, com a data e o primeiro número.
 */

const MOUSE = "(pointer: fine)"

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/** Se há mouse (e a máquina aguenta as fotos de fundo). No servidor, não. */
function useComMouse() {
  return useSyncExternalStore(
    (avisar) => {
      const consulta = matchMedia(MOUSE)
      consulta.addEventListener("change", avisar)
      return () => consulta.removeEventListener("change", avisar)
    },
    () => matchMedia(MOUSE).matches && !maquinaLeve(),
    () => false,
  )
}

/**
 * A foto em duotone vinho: em preto e branco, com o contraste achatado (as
 * telas claras escurecem, as escuras clareiam um pouco, então os dois tipos
 * de print dão o mesmo tom) e a cor do vinho por cima, que guarda só a luz
 * da foto. Quem chama isola a mistura (`isolate`).
 */
function FotoTingida({
  className,
  foto,
}: {
  className?: string
  foto: string
}) {
  return (
    <>
      <Image
        src={foto}
        alt=""
        fill
        sizes="100vw"
        className={cn(
          "object-cover object-top contrast-50 grayscale",
          className,
        )}
      />
      <span className="absolute inset-0 bg-vinho-claro mix-blend-color" />
    </>
  )
}

/** Uma foto do fundo; a opacidade fica nela, que faz o crossfade. */
function CamadaFundo({
  caso,
  opacidade,
}: {
  caso: CasoCartao
  opacidade: string
}) {
  if (!caso.foto) return null
  return (
    <div
      className={cn(
        "absolute inset-0 isolate transition-opacity duration-1000 ease-out-expo motion-reduce:transition-none",
        opacidade,
      )}
    >
      <FotoTingida className="blur-sm brightness-50" foto={caso.foto} />
    </div>
  )
}

/**
 * O fundo da seção, da largura da janela, saindo um pouco acima e abaixo e
 * sumindo nas pontas, para não virar uma faixa com borda.
 */
function Fundo({
  ativo,
  casos,
}: {
  ativo: null | number
  casos: CasoCartao[]
}) {
  const vez = ativo ?? 0
  const opacidade = (i: number) => {
    if (i !== vez) return "opacity-0"
    return ativo === null ? "opacity-30" : "opacity-100"
  }
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -inset-y-24 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_22%,black_78%,transparent)]"
    >
      {casos.map((caso, i) => (
        <CamadaFundo key={caso.slug} caso={caso} opacidade={opacidade(i)} />
      ))}
      <div className="absolute inset-0 bg-linear-to-r from-background/75 via-background/45 to-background/25" />
      <div className="absolute inset-0 bg-radial from-transparent to-background/80" />
    </div>
  )
}

/** À direita: a data em repouso; aceso, o primeiro número em Anton. */
function Lado({ aceso, caso }: { aceso: boolean; caso: CasoCartao }) {
  const sobe =
    "col-start-1 row-start-1 transition-[opacity,translate] duration-500 ease-out-expo motion-reduce:transition-none"
  const numero = caso.metricas[0]
  return (
    <span className="hidden shrink-0 items-center justify-items-end pointer-fine:grid">
      <span
        className={cn(
          sobe,
          "font-mono text-xs text-muted-foreground",
          aceso && numero && "-translate-y-3 opacity-0",
        )}
      >
        {caso.data}
      </span>
      {numero ? (
        <span
          className={cn(
            sobe,
            "flex items-end gap-3",
            !aceso && "translate-y-3 opacity-0",
          )}
        >
          <span className="font-numeros text-5xl leading-none whitespace-nowrap lg:text-6xl">
            {numero.valor}
          </span>
          <span className="line-clamp-2 max-w-44 font-mono text-xs/tight text-muted-foreground">
            {numero.rotulo}
          </span>
        </span>
      ) : null}
    </span>
  )
}

/** Sem mouse: a faixa fina da foto embaixo do título, com data e número. */
function Faixa({ caso }: { caso: CasoCartao }) {
  const numero = caso.metricas[0]
  return (
    <span className="relative isolate flex h-14 items-center justify-between gap-4 overflow-hidden rounded-lg bg-void px-4 pointer-fine:hidden">
      {caso.foto ? (
        <span className="absolute inset-0 isolate -z-10">
          <FotoTingida className="brightness-75" foto={caso.foto} />
        </span>
      ) : null}
      <span className="absolute inset-0 -z-10 bg-linear-to-r from-background/80 to-background/10" />
      <span className="font-mono text-xs text-foreground/80">{caso.data}</span>
      {numero ? (
        <span className="font-numeros text-3xl leading-none">
          {numero.valor}
        </span>
      ) : null}
    </span>
  )
}

interface PropsLinha {
  apagado: boolean
  aceso: boolean
  caso: CasoCartao
  mudar: (ativo: null | number) => void
  posicao: number
}

function Linha({ apagado, aceso, caso, mudar, posicao }: PropsLinha) {
  const acender = () => mudar(posicao)
  const apagar = () => mudar(null)
  return (
    <li className="relative">
      <Link
        href={linkCaso(caso.slug)}
        onPointerEnter={acender}
        onPointerLeave={apagar}
        onFocus={acender}
        onBlur={apagar}
        className={cn(
          "flex flex-col gap-4 py-6 transition-opacity duration-500 outline-none md:py-8 pointer-fine:flex-row pointer-fine:items-center pointer-fine:justify-between pointer-fine:gap-10",
          apagado && "opacity-30",
        )}
      >
        <span className="relative min-w-0">
          <span
            aria-hidden
            className={cn(
              "absolute top-0 left-0 font-mono text-3xl text-vinho-claro transition-[opacity,translate] duration-500 ease-out-expo motion-reduce:transition-none md:text-4xl lg:text-5xl",
              !aceso && "-translate-x-4 opacity-0",
            )}
          >
            ❯
          </span>
          <span
            className={cn(
              "block pr-10 text-3xl font-semibold tracking-tight text-balance transition-[translate] duration-500 ease-out-expo motion-reduce:transition-none md:pr-12 md:text-4xl lg:pr-16 lg:text-5xl",
              aceso && "translate-x-10 md:translate-x-12 lg:translate-x-16",
            )}
          >
            {caso.titulo}
          </span>
        </span>
        <Lado aceso={aceso} caso={caso} />
        <Faixa caso={caso} />
      </Link>
      {/* O laser acende no fio de baixo da linha acesa. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 -bottom-px h-px origin-left bg-vinho-claro luz-vinho-fraca transition-[scale] duration-700 ease-out-expo motion-reduce:transition-none",
          !aceso && "scale-x-0",
        )}
      />
    </li>
  )
}

export function Casos5({ projeto, rotulos }: PropsMock) {
  const casos = projeto.casos
  const [ativo, setAtivo] = useState<null | number>(null)
  const comMouse = useComMouse()
  if (casos.length === 0) return null
  return (
    <section className="relative isolate flex flex-col gap-6 border-t border-border pt-10">
      {comMouse ? <Fundo ativo={ativo} casos={casos} /> : null}
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <ul className="flex flex-col divide-y divide-border">
        {casos.map((caso, i) => (
          <Linha
            key={caso.slug}
            aceso={ativo === i}
            apagado={ativo !== null && ativo !== i}
            caso={caso}
            mudar={setAtivo}
            posicao={i}
          />
        ))}
      </ul>
    </section>
  )
}
