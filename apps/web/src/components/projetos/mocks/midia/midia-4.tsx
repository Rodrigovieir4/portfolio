"use client"

import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"

import { areaDeRolagem } from "@/components/inicio/rolagem"
import { Ampliada } from "@/components/projetos/midia-projeto"

import { type PropsMock } from "../partes"
import { comMovimento, EmBreve, VideoMudo } from "./midia-2"

/*
 * Mídia 4, "expandir ao rolar" (30/12): o vídeo nasce do tamanho do
 * contêiner, com os cantos redondos e o fio fino, e cresce até a largura
 * inteira da janela (cantos indo a zero, fio sumindo) conforme o meio dele
 * chega ao meio da tela. Embaixo, as telas numa grade de 2 colunas (3 no
 * lg), cada coluna derivando numa velocidade, de leve. Clicar amplia. Sem
 * movimento ou em máquina fraca: tudo parado, no tamanho do contêiner.
 */

/** Quanto cada coluna deriva por pixel de distância ao meio da tela. */
const DERIVA = [0.03, 0.11, 0.06]

const RAIO = 24

const limitar = (v: number) => Math.min(Math.max(v, 0), 1)

interface RefsExpandir {
  fio: RefObject<HTMLSpanElement | null>
  palco: RefObject<HTMLDivElement | null>
  quadro: RefObject<HTMLDivElement | null>
}

/**
 * Cresce o vídeo com a rolagem. O palco guarda em cima e embaixo o espaço
 * que o vídeo vai ocupar crescido, para não cobrir as seções vizinhas; o
 * crescimento é só transform, sem mexer no layout a cada quadro.
 */
function useExpandir({ fio, palco, quadro }: RefsExpandir) {
  useEffect(() => {
    const [area, p, q, f] = [
      areaDeRolagem(),
      palco.current,
      quadro.current,
      fio.current,
    ]
    if (!area || !p || !q || !f || !comMovimento()) return
    let maximo = 1
    const mover = () => {
      const caixa = area.getBoundingClientRect()
      const r = p.getBoundingClientRect()
      const bruto = limitar(
        (caixa.bottom - r.top) / (caixa.height / 2 + r.height / 2),
      )
      const t = bruto * bruto * (3 - 2 * bruto)
      const escala = 1 + (maximo - 1) * t
      // O contêiner já fica no meio; isto só corrige a barra de rolagem.
      const dx = (caixa.left + caixa.width / 2 - (r.left + r.width / 2)) * t
      q.style.transform = `translate3d(${dx}px, 0, 0) scale(${escala})`
      // O raio encolhe junto com a escala: desfaz para o canto ir a zero.
      const raio = `${(RAIO * (1 - t)) / escala}px`
      q.style.borderRadius = raio
      f.style.borderRadius = raio
      f.style.opacity = String(1 - t)
    }
    const medir = () => {
      maximo = area.clientWidth / p.clientWidth
      p.style.paddingBlock = `${((maximo - 1) * q.offsetHeight) / 2}px`
      mover()
    }
    const observador = new ResizeObserver(medir)
    observador.observe(area)
    area.addEventListener("scroll", mover, { passive: true })
    return () => {
      observador.disconnect()
      area.removeEventListener("scroll", mover)
      p.style.paddingBlock = ""
      q.style.cssText = ""
      f.style.cssText = ""
    }
  }, [fio, palco, quadro])
}

function Expandir(props: PropsMock) {
  const fio = useRef<HTMLSpanElement>(null)
  const palco = useRef<HTMLDivElement>(null)
  const quadro = useRef<HTMLDivElement>(null)
  useExpandir({ fio, palco, quadro })
  return (
    <div ref={palco}>
      <div
        ref={quadro}
        className="relative overflow-hidden rounded-3xl bg-card will-change-transform"
      >
        <VideoMudo {...props} className="block aspect-video w-full" />
        <span
          ref={fio}
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl border border-border"
        />
      </div>
    </div>
  )
}

/**
 * A deriva da grade: cada tela anda na velocidade da coluna dela, pela
 * distância do meio da grade ao meio da tela (contida a uma tela).
 */
function useDeriva(grade: RefObject<HTMLUListElement | null>) {
  useEffect(() => {
    const [area, g] = [areaDeRolagem(), grade.current]
    if (!area || !g || !comMovimento()) return
    let colunas = 1
    const itens = [...g.children].filter((i) => i instanceof HTMLElement)
    const mover = () => {
      const caixa = area.getBoundingClientRect()
      const r = g.getBoundingClientRect()
      const meio = caixa.top + caixa.height / 2
      const distancia = r.top + r.height / 2 - meio
      const base = Math.min(Math.max(distancia, -caixa.height), caixa.height)
      for (const [i, item] of itens.entries()) {
        const y = base * (DERIVA[i % colunas] ?? 0)
        item.style.transform = `translate3d(0, ${y}px, 0)`
      }
    }
    const medir = () => {
      colunas = getComputedStyle(g).gridTemplateColumns.split(" ").length
      mover()
    }
    const observador = new ResizeObserver(medir)
    observador.observe(g)
    area.addEventListener("scroll", mover, { passive: true })
    return () => {
      observador.disconnect()
      area.removeEventListener("scroll", mover)
      for (const item of itens) item.style.transform = ""
    }
  }, [grade])
}

function Grade({
  props,
  setVez,
}: {
  props: PropsMock
  setVez: (v: number) => void
}) {
  const { projeto, rotulos } = props
  const grade = useRef<HTMLUListElement>(null)
  useDeriva(grade)
  return (
    <section aria-label={rotulos.midia.galeria}>
      <ul
        ref={grade}
        className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3"
      >
        {projeto.fotos.map((foto, i) => (
          <li key={foto} className="will-change-transform">
            <button
              type="button"
              aria-label={`${rotulos.midia.ampliar} ${i + 1}`}
              onClick={() => setVez(i)}
              className="group block w-full cursor-zoom-in rounded-2xl border border-border bg-card p-1 transition-colors duration-300 hover:border-vinho-claro/50"
            >
              <span className="relative block aspect-4/3 overflow-hidden rounded-xl bg-background">
                <Image
                  src={foto}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 26rem, 50vw"
                  className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-103"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Midia4(props: PropsMock) {
  const { projeto, rotulos } = props
  const [vez, setVez] = useState<null | number>(null)
  if (!projeto.video && projeto.fotos.length === 0)
    return <EmBreve rotulo={rotulos.midia.emBreve} />
  return (
    <div className="flex flex-col gap-16 md:gap-24">
      {projeto.video ? <Expandir {...props} /> : null}
      {projeto.fotos.length > 0 ? (
        <Grade props={props} setVez={setVez} />
      ) : null}
      <Ampliada
        fotos={projeto.fotos}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </div>
  )
}
