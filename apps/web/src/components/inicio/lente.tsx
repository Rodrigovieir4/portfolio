"use client"

import type { RefObject } from "react"

import gsap from "gsap"
import { Fragment, useEffect, useRef } from "react"

import { useLuzGiro } from "./borda-luz"
import { aguentaShader } from "./capacidade"

/*
 * A lente da beira da tela da "Image Gallery" (o shader de pós do original,
 * pedido do Rodrigo em 10/12), num filtro SVG sobre o carrossel. Perto das
 * laterais, cada ponto mostra o que está mais para dentro: a ponta estica
 * para fora e o topo sobe em curva. O vermelho anda 6% a mais e o azul 6% a
 * menos, então as cores se separam na beira. O cartão distorce, não vira.
 */

const ID = "lente-casos"
/** Largura da beira que entorta, em fração do menor lado da janela. */
const BEIRA = 0.2
/** Quanto a beira puxa de dentro, em fração da largura dela (0,46 lá). */
const PUXA = 0.46
/**
 * Quanto a imagem cresce para cima na beira, presa embaixo; sobe aos poucos
 * desde o começo da beira (linear), para o topo fazer curva, não gancho.
 */
const SOBE = 0.06
/** Folga em cima do palco, para o topo que sobe, em fração da altura. */
const FOLGA = 0.25
/** O deslocamento de cada cor, em volta do verde (1,06, 1 e 0,94 lá). */
const CORES = [1.06, 1, 0.94] as const
/** Colunas do mapa de deslocamento; ele é liso e o navegador interpola. */
const COLUNAS = 256

/** Linhas do feColorMatrix que deixam só uma cor (e o alfa). */
const LINHAS = ["1 0 0 0 0", "0 1 0 0 0", "0 0 1 0 0"]
const soCor = (canal: number) =>
  [
    ...LINHAS.map((linha, i) => (i === canal ? linha : "0 0 0 0 0")),
    "0 0 0 1 0",
  ].join(" ")

interface Mapa {
  escala: number
  topo: number
  total: number
  url: string
}

/**
 * O mapa de deslocamento: vermelho é o x e verde o y de onde cada ponto
 * busca a cor (0,5 = dali mesmo), num retângulo que cobre o palco e a folga
 * de cima.
 */
function desenharMapa({
  altura,
  beira,
  largura,
}: Record<"altura" | "beira" | "largura", number>): Mapa | null {
  const topo = altura * FOLGA
  const total = altura + topo
  const puxa = beira * PUXA
  const escala = 2 * Math.max(puxa, total * SOBE) + 2
  const tela = document.createElement("canvas")
  tela.width = COLUNAS
  tela.height = Math.max(2, Math.round((COLUNAS * total) / largura))
  const contexto = tela.getContext("2d")
  if (!contexto) return null
  const imagem = contexto.createImageData(tela.width, tela.height)
  for (let j = 0; j < tela.height; j++) {
    const acima = Math.max(0, total - ((j + 0.5) / tela.height) * total)
    for (let i = 0; i < tela.width; i++) {
      const x = ((i + 0.5) / tela.width) * largura
      const esquerda = Math.max(0, 1 - x / beira)
      const direita = Math.max(0, 1 - (largura - x) / beira)
      const k = (j * tela.width + i) * 4
      imagem.data[k] =
        255 * (0.5 + (puxa * (esquerda ** 2 - direita ** 2)) / escala)
      imagem.data[k + 1] =
        255 * (0.5 + (acima * SOBE * Math.max(esquerda, direita)) / escala)
      imagem.data[k + 3] = 255
    }
  }
  contexto.putImageData(imagem, 0, 0)
  return { escala, topo, total, url: tela.toDataURL() }
}

/** O filtro, escondido; `useLente` mede, desenha o mapa e liga. */
export function FiltroLente({
  filtroRef,
}: {
  filtroRef: RefObject<null | SVGFilterElement>
}) {
  return (
    <svg aria-hidden className="pointer-events-none absolute size-0">
      <filter
        ref={filtroRef}
        id={ID}
        colorInterpolationFilters="sRGB"
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
      >
        <feImage preserveAspectRatio="none" result="mapa" />
        {CORES.map((_, canal) => (
          <Fragment key={canal}>
            <feDisplacementMap
              in="SourceGraphic"
              in2="mapa"
              result={`d${canal}`}
              scale={0}
              xChannelSelector="R"
              yChannelSelector="G"
            />
            <feColorMatrix
              in={`d${canal}`}
              result={`c${canal}`}
              values={soCor(canal)}
            />
          </Fragment>
        ))}
        <feComposite
          in="c0"
          in2="c1"
          k2={1}
          k3={1}
          operator="arithmetic"
          result="c01"
        />
        <feComposite in="c01" in2="c2" k2={1} k3={1} operator="arithmetic" />
      </filter>
    </svg>
  )
}

/** Espera o mapa novo decodificar, para o filtro não usar um vazio. */
async function decodificar(url: string) {
  const previa = new Image()
  previa.src = url
  await previa.decode().catch(() => undefined)
}

/**
 * Liga a lente no palco (e a luz que acende quando ele gira, borda-luz.ts,
 * que vale mesmo sem a lente). Só com placa de vídeo e fora de máquina
 * fraca (o mesmo corte do laser): sem ela o filtro roda no processador a
 * cada quadro. Some junto com a grade (`faixa.grade`) e se refaz quando o palco
 * muda de tamanho; enquanto o mapa novo carrega, fica desligada, para não
 * piscar deslocada.
 */
export function useLente({
  faixaRef,
  palcoRef,
}: {
  faixaRef: RefObject<{ grade: number; pos: number }>
  palcoRef: RefObject<HTMLElement | null>
}) {
  const filtroRef = useRef<SVGFilterElement>(null)
  useLuzGiro({ faixaRef, palcoRef })
  useEffect(() => {
    const palco = palcoRef.current
    const filtro = filtroRef.current
    const mapa = filtro?.querySelector("feImage")
    if (!palco || !filtro || !mapa || !aguentaShader()) return
    const passos = filtro.querySelectorAll("feDisplacementMap")
    const estado = { escala: 0, forca: -1, pronto: false }
    const aplicar = () => {
      const forca = estado.pronto ? 1 - faixaRef.current.grade : 0
      if (forca === estado.forca) return
      estado.forca = forca
      for (const [canal, passo] of passos.entries())
        passo.setAttribute(
          "scale",
          String(estado.escala * (CORES[canal] ?? 1) * forca),
        )
      palco.style.filter = forca > 0.001 ? `url(#${ID})` : ""
    }
    const medir = async () => {
      estado.pronto = false
      aplicar()
      const novo = desenharMapa({
        altura: palco.offsetHeight,
        beira: BEIRA * Math.min(innerWidth, innerHeight),
        largura: palco.offsetWidth,
      })
      if (!novo) return
      const caixa = { height: novo.total, width: palco.offsetWidth, x: 0 }
      for (const [nome, valor] of Object.entries({ ...caixa, y: -novo.topo })) {
        filtro.setAttribute(nome, String(valor))
        mapa.setAttribute(nome, String(valor))
      }
      await decodificar(novo.url)
      mapa.setAttribute("href", novo.url)
      requestAnimationFrame(() => {
        estado.escala = novo.escala
        estado.pronto = true
      })
    }
    const observador = new ResizeObserver(() => void medir())
    observador.observe(palco)
    gsap.ticker.add(aplicar)
    return () => {
      observador.disconnect()
      gsap.ticker.remove(aplicar)
      palco.style.filter = ""
    }
  }, [faixaRef, palcoRef])
  return filtroRef
}
