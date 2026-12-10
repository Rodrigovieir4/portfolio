"use client"

import type { ReactNode } from "react"

import { Button } from "@portfolio/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@portfolio/ui/components/dialog"
import { Toggle } from "@portfolio/ui/components/toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@portfolio/ui/components/toggle-group"
import {
  ChevronRight,
  GalleryHorizontal,
  LayoutGrid,
  Volume2,
  VolumeX,
} from "lucide-react"
import Image from "next/image"
import { useCallback, useEffect, useRef, useState } from "react"

import { Link } from "@/i18n/navigation"

import { bipe, BIPES } from "./som"
import { useEntrada } from "./use-entrada"
import { modulo, useAvancar, useFaixa, usePassagem } from "./use-faixa"

export interface CasoGaleria {
  foto: string
  projeto: string
  resumo: string
  slug: string
  stack: string
  titulo: string
}

interface Rotulos {
  carrossel: string
  grade: string
  ler: string
  som: string
  vista: string
}

const doisDigitos = (n: number) => String(n).padStart(2, "0")

/** Os botões de ícone embaixo: sem fundo, apagados, claros quando ligados. */
const ICONE =
  "bg-transparent px-1.5 text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-transparent aria-pressed:text-foreground data-[state=on]:bg-transparent data-[state=on]:text-foreground"

/**
 * A tela do projeto, que entra em desfoque na primeira vez. O invólucro
 * `data-revelar` é o que desfoca de novo quando o cartão entra pela borda ao
 * girar (revelar.ts); a entrada da seção
 * fica no de dentro, que tem a animação dela.
 */
function Midia({ foto }: { foto: string }) {
  return (
    <span data-revelar className="absolute inset-0">
      <span className="absolute inset-0 entrada-desfoque">
        <Image
          src={foto}
          alt=""
          fill
          draggable={false}
          sizes="(min-width: 1024px) 20vw, 70vw"
          className="object-cover object-top"
        />
      </span>
    </span>
  )
}

/** Dentro do cartão do centro: o projeto, o título e o convite a ler. */
function Legenda({
  caso,
  rotuloLer,
}: {
  caso: CasoGaleria
  rotuloLer: string
}) {
  return (
    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-3 flex-col gap-2 bg-linear-to-t from-background/95 via-background/60 to-transparent p-5 pt-20 opacity-0 transition duration-500 group-data-[ativo=true]:translate-y-0 group-data-[ativo=true]:opacity-100 group-data-[ativo=true]:delay-200 lg:p-6 lg:pt-24">
      <span className="font-mono text-xs tracking-widest text-vinho-claro uppercase">
        {caso.projeto}
      </span>
      <span className="line-clamp-3 text-xl font-semibold tracking-tight text-balance text-foreground lg:text-2xl">
        {caso.titulo}
      </span>
      <span className="font-mono text-xs text-foreground/70">
        {rotuloLer} →
      </span>
    </span>
  )
}

/**
 * Um cartão da faixa: a moldura com a tela, que a faixa encurta por baixo
 * (use-faixa.ts); dentro dela, só no do centro, o rótulo em mono no alto
 * (só o número, sem fundo; o projeto já está na legenda, pedido do Rodrigo
 * em 10/12) e a legenda embaixo. Com o mouse em cima, o cartão cresce 1,5% e
 * clareia 8%, como na "Image Gallery". Na grade, todos vão no Tab.
 */
function Cartao({
  acoes,
  caso,
}: {
  acoes: {
    ativo: boolean
    grade: boolean
    /** "07 / 23", no rótulo, para ninguém se perder na volta. */
    numero: string
    onClick: () => void
    refCartao: (no: HTMLElement | null) => void
    rotuloLer: string
  }
  caso: CasoGaleria
}) {
  const { ativo, grade, numero, onClick, refCartao, rotuloLer } = acoes
  return (
    <button
      ref={refCartao}
      type="button"
      tabIndex={ativo || grade ? 0 : -1}
      aria-label={ativo || grade ? `${rotuloLer}: ${caso.titulo}` : caso.titulo}
      aria-current={ativo ? "true" : undefined}
      onClick={onClick}
      data-ativo={ativo}
      className="group absolute top-0 left-1/2 -ml-[calc(var(--cartao)/2)] w-(--cartao) origin-top cursor-pointer text-left will-change-transform outline-none select-none"
    >
      <span
        data-moldura
        className="relative block h-[calc(var(--cartao)*1.43)] overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-[box-shadow,scale,filter] duration-300 group-hover:scale-[1.015] group-hover:brightness-108 group-focus-visible:ring-2 group-focus-visible:ring-vinho-claro"
      >
        <Midia foto={caso.foto} />
        {/* Só no do centro (pedido do Rodrigo, 10/12: os outros ficam só
            com a tela), sem caixa: o degradê da legenda, espelhado, deixa
            o número ler sobre telas com texto em cima. */}
        <span
          data-rotulo
          className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-background via-background/60 to-transparent px-4 pt-4 pb-10 font-mono text-xs tracking-widest text-vinho-claro opacity-0 transition-opacity duration-500 group-data-[ativo=true]:opacity-100 lg:px-5"
        >
          <span data-numero className="tabular-nums">
            {numero}
          </span>
        </span>
        <Legenda caso={caso} rotuloLer={rotuloLer} />
      </span>
    </button>
  )
}

/** O detalhe do caso: a tela de um lado e, do outro, o resumo e o link. */
function Detalhe({
  caso,
  estado,
}: {
  caso: CasoGaleria
  estado: {
    aberto: boolean
    numero: string
    onFechar: () => void
    rotuloLer: string
  }
}) {
  return (
    <Dialog
      open={estado.aberto}
      onOpenChange={(abrir) => !abrir && estado.onFechar()}
    >
      <DialogContent className="grid-cols-1 gap-0 overflow-hidden p-0 sm:max-w-4xl md:grid-cols-2">
        <div className="relative aspect-square md:aspect-auto">
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="(min-width: 768px) 28rem, 100vw"
            className="object-cover object-top"
          />
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
          <p className="font-mono text-xs tracking-widest text-vinho-claro uppercase">
            {estado.numero} · {caso.projeto}
          </p>
          <DialogTitle className="font-mono text-3xl leading-tight font-medium tracking-tight text-balance uppercase md:text-4xl">
            {caso.titulo}
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed text-pretty text-muted-foreground">
            {caso.resumo}
          </DialogDescription>
          <p className="font-mono text-xs text-muted-foreground">
            {caso.stack}
          </p>
          <Button asChild variant="vinho" size="pilula" className="self-start">
            <Link
              href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
            >
              {estado.rotuloLer} <ChevronRight />
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Embaixo: o som à esquerda e o switch de carrossel e grade à direita, só
 * ícones, sem borda nem fundo, como os links do site (pedidos do Rodrigo,
 * 10/12); o ligado fica claro, o resto apagado.
 */
function Controles({
  galeria,
  rotulos,
}: {
  galeria: ReturnType<typeof useGaleria>
  rotulos: Rotulos
}) {
  const { grade, ligarSom, som, trocarVista } = galeria
  return (
    <div className="mx-auto mt-4 flex max-w-7xl items-center justify-between px-4 lg:px-8">
      <Toggle
        pressed={som}
        onPressedChange={ligarSom}
        aria-label={rotulos.som}
        className={ICONE}
      >
        {som ? <Volume2 /> : <VolumeX />}
      </Toggle>
      <ToggleGroup
        type="single"
        spacing={1}
        value={grade ? "grade" : "carrossel"}
        onValueChange={trocarVista}
        aria-label={rotulos.vista}
      >
        <ToggleGroupItem
          value="carrossel"
          aria-label={rotulos.carrossel}
          className={ICONE}
        >
          <GalleryHorizontal />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="grade"
          aria-label={rotulos.grade}
          className={ICONE}
        >
          <LayoutGrid />
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}

/**
 * O som, desligado até a pessoa ligar: bipa ao trocar o caso do centro e ao
 * abrir o detalhe (som.ts).
 */
function useSom({ ativo, detalhe }: { ativo: number; detalhe: boolean }) {
  const [som, setSom] = useState(false)
  const somRef = useRef(som)
  useEffect(() => {
    somRef.current = som
  }, [som])
  useEffect(() => {
    if (somRef.current) bipe(BIPES.trocar)
  }, [ativo])
  useEffect(() => {
    if (detalhe && somRef.current) bipe(BIPES.abrir)
  }, [detalhe])
  const ligarSom = (ligar: boolean) => {
    setSom(ligar)
    if (ligar) bipe(BIPES.ligar)
  }
  return { ligarSom, som }
}

const PASSOS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 }

/**
 * As setas do teclado andam um caso, como na "Image Gallery": valem com a
 * galeria na tela, sem precisar do foco nela (pedido do Rodrigo, 10/12). Não
 * valem na grade, com o detalhe aberto, digitando num campo nem quando outro
 * componente já usou a tecla (o switch, por exemplo).
 */
function useSetas({
  andar,
  ativas,
}: {
  andar: (passo: number) => void
  ativas: boolean
}) {
  useEffect(() => {
    if (!ativas) return
    const tecla = (evento: KeyboardEvent) => {
      const alvo = evento.target
      const digitando =
        alvo instanceof HTMLElement &&
        (alvo.isContentEditable ||
          /^(?:INPUT|SELECT|TEXTAREA)$/.test(alvo.tagName))
      const passo = PASSOS[evento.key]
      if (!passo || digitando || evento.defaultPrevented) return
      if (evento.altKey || evento.ctrlKey || evento.metaKey) return
      evento.preventDefault()
      andar(passo)
    }
    addEventListener("keydown", tecla)
    return () => removeEventListener("keydown", tecla)
  }, [andar, ativas])
}

/** A faixa, a passagem sozinha, a grade, o som e o detalhe, num lugar só. */
function useGaleria(total: number) {
  const passagem = usePassagem()
  const faixa = useFaixa({ onMexeu: passagem.mexer, total })
  const { ativo, cartoesRef, centrar, mostrarGrade, palcoRef, pular } = faixa
  const ativoRef = useRef(ativo)
  useEffect(() => {
    ativoRef.current = ativo
  }, [ativo])
  useEntrada({ ativoRef, cartoesRef, palcoRef })
  const [detalhe, setDetalhe] = useState(false)
  const [grade, setGrade] = useState(false)

  const avancar = useCallback(() => centrar(ativo + 1), [ativo, centrar])
  useAvancar({ avancar, intervalo: grade ? null : passagem.passar })

  const escolher = (indice: number) => {
    passagem.mexer()
    centrar(modulo(indice, total))
  }
  useSetas({
    andar: (passo) => escolher(ativo + passo),
    ativas: passagem.naTela && !grade && !detalhe,
  })
  // O foco segue o caso do centro.
  useEffect(() => {
    if (palcoRef.current?.contains(document.activeElement))
      cartoesRef.current[ativo]?.focus({ preventScroll: true })
  }, [ativo, cartoesRef, palcoRef])

  const clicar = (indice: number) => {
    if (!faixa.arrastar.clicou()) return
    if (grade) pular(indice)
    if (grade || indice === ativo) setDetalhe(true)
    else escolher(indice)
  }
  const trocarVista = (vista: string) => {
    if (!vista) return
    passagem.mexer()
    setGrade(vista === "grade")
    mostrarGrade(vista === "grade")
  }

  return {
    ...faixa,
    ...useSom({ ativo, detalhe }),
    alvoRef: passagem.alvoRef,
    clicar,
    detalhe,
    grade,
    pausa: passagem.pausa,
    setDetalhe,
    trocarVista,
  }
}

/**
 * A faixa com os cartões, que se arrasta. O cartão sai da largura da tela ou
 * da altura, o que for menor, para a seção inteira caber numa tela (pedido
 * do Rodrigo, 10/12): o que não é cartão (cabeçalho do site, título,
 * botões e folgas) soma uns 17,5rem no celular e 18,5rem no computador. A
 * grade usa o mesmo palco. A altura é a `svh`, a da tela com as barras do
 * navegador à mostra, para o cartão não mudar de tamanho quando elas somem.
 */
function Palco({
  casos,
  galeria,
  rotuloLer,
}: {
  casos: CasoGaleria[]
  galeria: ReturnType<typeof useGaleria>
  rotuloLer: string
}) {
  const { arrastar, ativo, cartoesRef, clicar, grade, palcoRef } = galeria
  const total = doisDigitos(casos.length)
  return (
    <div className="relative overflow-x-clip">
      <div
        ref={palcoRef}
        {...arrastar.handlers}
        className="relative h-[calc(var(--cartao)*1.43)] touch-pan-y [--cartao:min(70vw,calc((100svh_-_17.5rem)/1.43))] lg:[--cartao:min(20vw,calc((100svh_-_18.5rem)/1.43))]"
      >
        {casos.map((item, indice) => (
          <Cartao
            key={item.slug}
            caso={item}
            acoes={{
              ativo: indice === ativo && !grade,
              grade,
              numero: `${doisDigitos(indice + 1)} / ${total}`,
              onClick: () => clicar(indice),
              refCartao: (no) => {
                cartoesRef.current[indice] = no
              },
              rotuloLer,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/** Embaixo da faixa: os controles e o detalhe do caso do centro. */
function Rodape({
  caso,
  galeria,
  rotulos,
  total,
}: {
  caso: CasoGaleria
  galeria: ReturnType<typeof useGaleria>
  rotulos: Rotulos
  total: number
}) {
  const { ativo, detalhe, setDetalhe } = galeria
  return (
    <>
      <Controles galeria={galeria} rotulos={rotulos} />
      <p aria-live="polite" className="sr-only">
        {caso.titulo}: {caso.resumo}
      </p>
      <Detalhe
        caso={caso}
        estado={{
          aberto: detalhe,
          numero: `${doisDigitos(ativo + 1)} / ${doisDigitos(total)}`,
          onFechar: () => setDetalhe(false),
          rotuloLer: rotulos.ler,
        }}
      />
    </>
  )
}

/**
 * Casos como a "Image Gallery" (Jainil, 21st.dev, pedido do Rodrigo em
 * 09/12), refeita em CSS e GSAP no lugar do WebGL: todos os casos numa
 * fileira que dá a volta e anda arrastando (como lá, sem embalo), com a roda
 * na horizontal, as setas do teclado e, no computador, a rolagem da
 * página. Os de fora só encurtam por baixo e, perto da borda da tela, a arte
 * entorta como numa lente (faixa-curva.ts); quem entra pela borda sai de um
 * borrão (revelar.ts). O do centro traz o número em cima e a legenda
 * embaixo, por dentro. Embaixo, o som e o switch de carrossel e grade.
 * Clicar no do centro (ou em qualquer um, na grade) abre o detalhe, com o
 * link para a história. Passa sozinho até a pessoa mexer.
 */
export function GaleriaCasos({
  cabecalho,
  casos,
  rotulos,
  todos,
}: {
  /** Comando e título da seção, à esquerda. */
  cabecalho: ReactNode
  casos: CasoGaleria[]
  rotulos: Rotulos
  /** Link para todos os casos, à direita do título. */
  todos: ReactNode
}) {
  const galeria = useGaleria(casos.length)
  const { alvoRef, ativo, pausa } = galeria
  const caso = casos[ativo]

  return (
    <div ref={alvoRef} {...pausa} className="relative">
      <div className="mx-auto mb-4 flex max-w-7xl items-end justify-between gap-6 px-4 lg:px-8">
        {cabecalho}
        {todos}
      </div>
      <Palco casos={casos} galeria={galeria} rotuloLer={rotulos.ler} />
      {caso ? (
        <Rodape
          caso={caso}
          galeria={galeria}
          rotulos={rotulos}
          total={casos.length}
        />
      ) : null}
    </div>
  )
}
