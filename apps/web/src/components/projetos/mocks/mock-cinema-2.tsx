"use client"

import Image from "next/image"
import { Fragment, useLayoutEffect, useRef } from "react"

import { Comando } from "@/components/inicio/comando"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"

import { Destaques, FaixaStack, Historia, Numeros } from "./mock-cinema"
import {
  type PropsMock,
  Acoes,
  Casos,
  Proximo,
  Status,
  Surgir,
  Video,
  Voltar,
} from "./partes"

/*
 * Mock 2, "gigante", derivado do cinema (mock 1) a pedido do Rodrigo (30/12):
 * "minimalismo, mas tudo bem trabalhado". Muda duas partes; o resto (stack
 * em faixa, história, destaques, números, casos discretos e próximo) é o do
 * cinema, importado de lá, na mesma ordem e no mesmo espaçamento.
 * - Topo: o nome ocupa a largura inteira do conteúdo numa linha só, com o
 *   tamanho calculado para a tinta das letras encostar nas duas margens. No
 *   celular, nome longo quebra numa palavra por linha. Embaixo, um fio e o
 *   resumo (7 de 12 colunas) com as ações à direita.
 * - Mídia: o vídeo de apresentação vai de ponta a ponta da tela, sem cantos
 *   nem moldura, só um fio em cima e embaixo; sem vídeo, a capa no lugar.
 *   Embaixo, a galeria (com a ampliação) começa na margem do conteúdo e
 *   corre até a borda direita da tela.
 */

/** Abaixo disso (px), o nome quebra numa palavra por linha. */
const MINIMO = 64

/** Tamanho (px) em que o nome é desenhado no canvas para ser medido. */
const REFERENCIA = 400

/** A tinta de um texto na REFERENCIA, em relação à origem e à base. */
interface Tinta {
  abaixo: number
  acima: number
  esquerda: number
  largura: number
}

/**
 * Desenha o texto num canvas e varre os pixels atrás da tinta. As medidas
 * prontas do canvas (actualBoundingBox) saem em degraus de 1,5% da letra no
 * Chrome: num nome de 500 px, 7 px de folga na margem.
 */
function varrer(pincel: CanvasRenderingContext2D, texto: string): Tinta {
  const fonte = { font: pincel.font, letterSpacing: pincel.letterSpacing }
  const { canvas } = pincel
  const [origem, base] = [REFERENCIA / 2, REFERENCIA * 1.5]
  canvas.width = Math.ceil(pincel.measureText(texto).width + REFERENCIA)
  canvas.height = REFERENCIA * 2
  // Mudar o tamanho do canvas zera o pincel.
  Object.assign(pincel, fonte)
  pincel.fillText(texto, origem, base)
  const { data } = pincel.getImageData(0, 0, canvas.width, canvas.height)
  const caixa = { x0: canvas.width, x1: 0, y0: canvas.height, y1: 0 }
  for (let i = 3; i < data.length; i += 4) {
    // Metade de cobertura: a borda da letra, com precisão de subpixel.
    if ((data[i] ?? 0) < 128) continue
    const x = ((i - 3) / 4) % canvas.width
    const y = Math.floor((i - 3) / 4 / canvas.width)
    caixa.x0 = Math.min(caixa.x0, x)
    caixa.x1 = Math.max(caixa.x1, x + 1)
    caixa.y0 = Math.min(caixa.y0, y)
    caixa.y1 = Math.max(caixa.y1, y + 1)
  }
  return {
    abaixo: caixa.y1 - base,
    acima: base - caixa.y0,
    esquerda: origem - caixa.x0,
    largura: caixa.x1 - caixa.x0,
  }
}

/**
 * Mede o nome uma vez (a medida não depende da largura): a linha inteira,
 * cada palavra e onde o CSS põe a linha de base dentro da caixa, com a
 * fonte, o peso, o espaçamento e a entrelinha reais.
 */
function medir(nome: HTMLElement) {
  const estilo = getComputedStyle(nome)
  const tamanho = Number.parseFloat(estilo.fontSize)
  const espaco = Number.parseFloat(estilo.letterSpacing) || 0
  const entrelinha = Number.parseFloat(estilo.lineHeight) / tamanho
  const pincel = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true })
  if (!pincel) return null
  pincel.font = `${estilo.fontWeight} ${REFERENCIA}px ${estilo.fontFamily}`
  pincel.letterSpacing = `${(espaco / tamanho) * REFERENCIA}px`
  const fonte = pincel.measureText("")
  let palavras: Tinta[] | undefined
  return {
    // Meia entrelinha mais a subida da fonte, como no CSS.
    base:
      (entrelinha * REFERENCIA +
        fonte.fontBoundingBoxAscent -
        fonte.fontBoundingBoxDescent) /
      2,
    entrelinha: entrelinha * REFERENCIA,
    linha: varrer(pincel, nome.textContent),
    // Cada palavra só é medida se o nome quebrar (celular, nome longo).
    palavras: () =>
      (palavras ??= [...nome.children].map((p) =>
        varrer(pincel, p.textContent),
      )),
  }
}

/**
 * Dá ao nome o tamanho em que a tinta (não a caixa da letra) vai de uma
 * margem à outra e puxa cada linha para a esquerda o tanto do respiro da
 * primeira letra. Em cima e embaixo, margens deixam a caixa rente à tinta
 * (o acento do "ê" sobe além dela, a perna do "y" desce), para o espaço em
 * volta ser medido da letra.
 */
function encaixar(
  nome: HTMLElement,
  { largura, medida }: { largura: number; medida: ReturnType<typeof medir> },
) {
  if (!medida || largura === 0) return
  const { base, entrelinha, linha, palavras } = medida
  const quebrar =
    nome.children.length > 1 && (largura * REFERENCIA) / linha.largura < MINIMO
  const linhas = quebrar ? palavras() : [linha]
  const escala = largura / Math.max(...linhas.map((l) => l.largura))
  const cima = (linhas[0]?.acima ?? 0) - base
  const baixo = base + (linhas.at(-1)?.abaixo ?? 0) - entrelinha
  nome.style.setProperty("font-size", `${escala * REFERENCIA}px`)
  nome.style.setProperty("margin-top", `${cima * escala}px`)
  nome.style.setProperty("margin-bottom", `${baixo * escala}px`)
  nome.setAttribute("data-linhas", quebrar ? "varias" : "uma")
  ;[...nome.children].forEach((palavra, i) => {
    const recuo = (quebrar || i === 0) && linhas[i] ? linhas[i].esquerda : 0
    ;(palavra as HTMLElement).style.setProperty(
      "margin-left",
      `${recuo * escala}px`,
    )
  })
}

/**
 * O nome do tamanho exato da largura. A régua (altura zero) é quem avisa a
 * troca de largura: observar o próprio nome faria o ajuste disparar de novo
 * a cada mudança de altura que ele mesmo causa.
 */
function NomeGigante({ nome }: { nome: string }) {
  const regua = useRef<HTMLSpanElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const [r, t] = [regua.current, titulo.current]
    if (!r || !t) return
    let medida = medir(t)
    const ajustar = () => encaixar(t, { largura: r.clientWidth, medida })
    ajustar()
    const observador = new ResizeObserver(ajustar)
    observador.observe(r)
    // Se a fonte ainda não chegou, a primeira medida foi com a reserva.
    if (document.fonts.status !== "loaded")
      void document.fonts.ready.then(() => {
        medida = medir(t)
        ajustar()
      })
    return () => observador.disconnect()
  }, [nome])
  return (
    <div>
      <span ref={regua} aria-hidden className="block h-0" />
      <h1
        ref={titulo}
        className="texto-gigante font-semibold tracking-tighter whitespace-nowrap data-[linhas=varias]:*:block"
      >
        {nome.split(" ").map((palavra, i) => (
          <Fragment key={palavra}>
            {i > 0 ? " " : null}
            <span>{palavra}</span>
          </Fragment>
        ))}
      </h1>
    </div>
  )
}

/** Comando e status em cima do nome; o resumo e as ações embaixo. */
function Topo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <header className="flex flex-col gap-10">
      <Voltar rotulos={rotulos} />
      <div className="flex flex-col gap-8 md:gap-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <Comando texto={`cd projetos/${projeto.slug}`} />
          <Status projeto={projeto} />
        </div>
        <NomeGigante nome={projeto.nome} />
      </div>
      <div className="grid gap-8 border-t border-border pt-8 lg:grid-cols-12 lg:gap-12">
        <p className="text-xl leading-snug text-pretty text-muted-foreground md:text-2xl lg:col-span-7">
          {projeto.resumo}
        </p>
        <div className="lg:col-span-5 lg:justify-self-end">
          <Acoes projeto={projeto} rotulos={rotulos} />
        </div>
      </div>
    </header>
  )
}

/** O vídeo (ou, sem ele, a capa) de uma borda à outra da tela. */
function Tela(props: PropsMock) {
  const { capa, video } = props.projeto
  if (!video && !capa) return null
  return (
    // Mais larga que o contêiner e centrada na coluna flex, transborda igual
    // para os dois lados. A área que rola não tem barra nativa (a do site é
    // sobreposta) e corta o que passa de lado: 100vw é a largura visível.
    <Surgir className="w-screen self-center border-y border-border bg-background">
      {video ? (
        <Video {...props} className="block aspect-video max-h-dvh w-full" />
      ) : (
        <div className="relative aspect-video max-h-dvh w-full">
          <Image
            src={capa ?? ""}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
      )}
    </Surgir>
  )
}

/** A tela de ponta a ponta e, embaixo, a galeria do MidiaProjeto. */
function Midia(props: PropsMock) {
  const { idioma, projeto, rotulos } = props
  const tela = Boolean(projeto.video ?? projeto.capa)
  return (
    <div className="flex flex-col gap-6">
      <Tela {...props} />
      {/* Sem vídeo, o MidiaProjeto mostra só a galeria (ou o "em breve"). */}
      {projeto.fotos.length > 0 || !tela ? (
        // A fileira começa na margem do conteúdo e corre até a borda direita
        // da tela, como quem continua fora dela; o "em breve" fica contido.
        <div className={projeto.fotos.length > 0 ? "w-[calc(50%+50vw)]" : ""}>
          <MidiaProjeto
            fotos={projeto.fotos}
            idioma={idioma}
            nome={projeto.nome}
            rotulos={rotulos.midia}
          />
        </div>
      ) : null}
    </div>
  )
}

/** Mock 2, "gigante": o topo e a mídia novos; o resto, o do cinema. */
export function MockCinema2(props: PropsMock) {
  const { projeto, rotulos } = props
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <div className="flex flex-col gap-10">
        <Midia {...props} />
        <FaixaStack stack={projeto.stack} />
      </div>
      <Historia projeto={projeto} rotulos={rotulos} />
      <Destaques projeto={projeto} rotulos={rotulos} />
      <Numeros projeto={projeto} rotulos={rotulos} />
      <Casos discreto projeto={projeto} rotulos={rotulos} />
      <Proximo projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
