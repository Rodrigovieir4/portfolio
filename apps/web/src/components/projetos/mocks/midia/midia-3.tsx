"use client"

import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"
import { useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Ampliada, useArrastar } from "@/components/projetos/midia-projeto"
import { cn } from "@/lib/utils"

import { type PropsMock } from "../partes"
import { EmBreve, VideoMudo } from "./midia-2"

/*
 * Mídia 3, "rolagem presa" (30/12): do lg para cima, a seção fica presa na
 * tela e a rolagem vertical anda a trilha de lado, o vídeo grande primeiro
 * e depois as telas, até a última encostar na margem. Embaixo, uma linha
 * laser fina mede o caminho e o contador mono diz onde se está. A seção
 * tem a altura do caminho da trilha (uma tela mais a sobra dela), então a
 * trilha anda na mesma velocidade da rolagem. No celular, com movimento
 * reduzido ou em máquina fraca: carrossel nativo com encaixe, sem prender.
 */

const doisDigitos = (n: number) => String(n).padStart(2, "0")

const PRESA = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"

function assinar(avisar: () => void) {
  const consulta = matchMedia(PRESA)
  consulta.addEventListener("change", avisar)
  return () => consulta.removeEventListener("change", avisar)
}

/** Se a seção prende (tela larga, com movimento e máquina que aguenta). */
function usePresa() {
  return useSyncExternalStore(
    assinar,
    () => matchMedia(PRESA).matches && !maquinaLeve(),
    () => false,
  )
}

/** O último item da trilha que já começou antes de `x`. */
function itemEm(trilho: HTMLElement, x: number) {
  let achado = 0
  for (const [i, item] of [...trilho.children].entries()) {
    if (item instanceof HTMLElement && item.offsetLeft <= x) achado = i
  }
  return achado
}

/** Pinta o caminho feito (de 0 a 1) na linha laser. */
function pintar(linha: RefObject<HTMLElement | null>, feito: number) {
  linha.current?.style.setProperty("width", `${feito * 100}%`)
}

interface PropsItens extends PropsMock {
  altura: string
  carregar: "eager" | "lazy"
  setVez: (v: number) => void
}

/** O vídeo e as telas, cada um numa moldura escura, todos da mesma altura. */
function Itens({ altura, carregar, setVez, ...props }: PropsItens) {
  const { projeto, rotulos } = props
  return (
    <>
      {projeto.video ? (
        <li className={cn("shrink-0 snap-start", altura)}>
          <div className="h-full rounded-3xl border border-border bg-card p-1.5 md:p-2">
            <VideoMudo
              {...props}
              className="block aspect-video h-full w-auto rounded-2xl bg-background"
            />
          </div>
        </li>
      ) : null}
      {projeto.fotos.map((foto, i) => (
        <li key={foto} className={cn("shrink-0 snap-start", altura)}>
          <button
            type="button"
            aria-label={`${rotulos.midia.ampliar} ${i + 1}`}
            onClick={() => setVez(i)}
            className="block h-full cursor-[inherit] rounded-2xl border border-border bg-card p-1 transition-colors duration-300 hover:border-vinho-claro/50"
          >
            <Image
              src={foto}
              alt=""
              width={0}
              height={0}
              draggable={false}
              loading={carregar}
              sizes="(min-width: 1024px) 50vw, 80vw"
              className="h-full w-auto rounded-xl"
            />
          </button>
        </li>
      ))}
    </>
  )
}

/**
 * O rodapé da trilha: o rótulo com o ❯, a linha laser (a ponta acesa anda
 * com o caminho) e o contador.
 */
function Rodape({
  ativo,
  linha,
  rotulo,
  total,
}: {
  ativo: number
  linha: RefObject<HTMLSpanElement | null>
  rotulo: string
  total: number
}) {
  return (
    <div className="flex items-center gap-6 font-mono text-xs text-muted-foreground">
      <span className="hidden tracking-widest uppercase md:inline">
        <span className="text-vinho-claro">❯</span> {rotulo}
      </span>
      <span aria-hidden className="relative h-px flex-1 bg-border">
        <span
          ref={linha}
          className="absolute inset-y-0 left-0 w-0 bg-vinho-claro luz-vinho-fraca"
        >
          <span className="absolute top-1/2 right-0 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-vinho-claro luz-vinho" />
        </span>
      </span>
      <span className="tabular-nums">
        <span className="text-foreground">{doisDigitos(ativo + 1)}</span>/
        {doisDigitos(total)}
      </span>
    </div>
  )
}

interface RefsPresa {
  janela: RefObject<HTMLDivElement | null>
  linha: RefObject<HTMLSpanElement | null>
  secao: RefObject<HTMLElement | null>
  trilho: RefObject<HTMLUListElement | null>
}

/**
 * A seção ganha a altura de uma tela mais o caminho da trilha; enquanto
 * ela passa presa, quanto já rolou (de 0 a 1) empurra a trilha para o
 * lado. O site rola na área do ScrollArea, não na janela.
 */
function useTrilhaPresa({ janela, linha, secao, trilho }: RefsPresa) {
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const [area, s, j, t] = [
      areaDeRolagem(),
      secao.current,
      janela.current,
      trilho.current,
    ]
    if (!area || !s || !j || !t) return
    let caminho = 0
    const mover = () => {
      const topo =
        s.getBoundingClientRect().top - area.getBoundingClientRect().top
      const feito = caminho > 0 ? Math.min(Math.max(-topo / caminho, 0), 1) : 0
      t.style.transform = `translate3d(${-feito * caminho}px, 0, 0)`
      pintar(linha, feito)
      setAtivo(itemEm(t, feito * t.offsetWidth))
    }
    const medir = () => {
      caminho = Math.max(0, t.offsetWidth - j.clientWidth)
      s.style.height = `${area.clientHeight + caminho}px`
      mover()
    }
    // As telas chegam depois e alargam a trilha; a janela muda no resize.
    const observador = new ResizeObserver(medir)
    observador.observe(t)
    observador.observe(j)
    area.addEventListener("scroll", mover, { passive: true })
    return () => {
      observador.disconnect()
      area.removeEventListener("scroll", mover)
      s.style.height = ""
      t.style.transform = ""
    }
  }, [janela, linha, secao, trilho])
  return ativo
}

function Presa(props: PropsMock & { setVez: (v: number) => void }) {
  const { projeto, rotulos } = props
  const janela = useRef<HTMLDivElement>(null)
  const linha = useRef<HTMLSpanElement>(null)
  const secao = useRef<HTMLElement>(null)
  const trilho = useRef<HTMLUListElement>(null)
  const ativo = useTrilhaPresa({ janela, linha, secao, trilho })
  const total = projeto.fotos.length + (projeto.video ? 1 : 0)
  return (
    // Sangra até as bordas da janela: a trilha entra e sai pelos lados.
    <section
      ref={secao}
      aria-label={rotulos.midia.galeria}
      className="relative left-1/2 h-svh w-screen -translate-x-1/2"
    >
      {/* Presa sob o cabeçalho (64px) enquanto a seção passa. */}
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-8">
          <div ref={janela}>
            <ul
              ref={trilho}
              className="relative flex w-max gap-5 will-change-transform"
            >
              <Itens {...props} altura="h-[56svh]" carregar="eager" />
            </ul>
          </div>
          <Rodape
            ativo={ativo}
            linha={linha}
            rotulo={rotulos.midia.galeria}
            total={total}
          />
        </div>
      </div>
    </section>
  )
}

/** No carrossel nativo, a linha e o contador seguem a rolagem de lado. */
function useTrilhaNativa(
  trilho: RefObject<HTMLUListElement | null>,
  linha: RefObject<HTMLSpanElement | null>,
) {
  const [ativo, setAtivo] = useState(0)
  useEffect(() => {
    const t = trilho.current
    if (!t) return
    const mover = () => {
      const sobra = t.scrollWidth - t.clientWidth
      const feito = sobra > 0 ? Math.min(t.scrollLeft / sobra, 1) : 0
      pintar(linha, feito)
      setAtivo(itemEm(t, t.scrollLeft + feito * t.clientWidth))
    }
    t.addEventListener("scroll", mover, { passive: true })
    return () => t.removeEventListener("scroll", mover)
  }, [trilho, linha])
  return ativo
}

function Nativa(props: PropsMock & { setVez: (v: number) => void }) {
  const { projeto, rotulos } = props
  const trilho = useRef<HTMLUListElement>(null)
  const linha = useRef<HTMLSpanElement>(null)
  const { arrastando, eventos } = useArrastar(trilho)
  const ativo = useTrilhaNativa(trilho, linha)
  const total = projeto.fotos.length + (projeto.video ? 1 : 0)
  return (
    <section aria-label={rotulos.midia.galeria} className="flex flex-col gap-6">
      <ul
        ref={trilho}
        {...eventos}
        className={cn(
          "relative flex [scrollbar-width:none] gap-3 overflow-x-auto overscroll-x-contain select-none md:cursor-grab md:gap-5",
          // Encaixe desligado no arrasto: senão cada passo do mouse encaixa.
          arrastando ? "md:cursor-grabbing" : "snap-x snap-mandatory",
        )}
      >
        <Itens
          {...props}
          altura="h-[clamp(11rem,48vw,28rem)]"
          carregar="lazy"
        />
      </ul>
      <Rodape
        ativo={ativo}
        linha={linha}
        rotulo={rotulos.midia.galeria}
        total={total}
      />
    </section>
  )
}

export function Midia3(props: PropsMock) {
  const { projeto, rotulos } = props
  const presa = usePresa()
  const [vez, setVez] = useState<null | number>(null)
  if (!projeto.video && projeto.fotos.length === 0)
    return <EmBreve rotulo={rotulos.midia.emBreve} />
  const Modo = presa ? Presa : Nativa
  return (
    <>
      <Modo {...props} setVez={setVez} />
      <Ampliada
        fotos={projeto.fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </>
  )
}
