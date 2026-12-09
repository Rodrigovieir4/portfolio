import type { RefObject } from "react"

import gsap from "gsap"
import { useEffect } from "react"

import { maquinaLeve } from "./capacidade"
import { type Medidas, passo } from "./faixa-curva"
import { type Revelacao, limpar, revelacaoDoEndereco } from "./revelar-efeitos"

/**
 * Cartões que entram pela borda da tela se revelam em blocos, como na "Image
 * Gallery" do Jainil (o shader de lá, refeito num canvas de 5×7 px por cartão,
 * ampliado sem suavizar): cada bloco abre numa hora sorteada e, por um
 * instante, mostra a cor média dele antes da tela de verdade. Com
 * `?revelar=` no endereço, troca pelos outros jeitos de revelar-efeitos.ts.
 */

const COLUNAS = 5
const LINHAS = 7
/** Quanto dura a revelação, em ms. */
const DURACAO = 750
/** Fora desta fração da largura (a partir do centro), o cartão saiu. */
const BORDA = 0.62
const ESCURO = [11, 11, 15] as const

interface Estado {
  cores: null | Uint8ClampedArray
  /** Quando a revelação começa (ms); `null` sem revelação. */
  inicio: null | number
  /** De onde o cartão entrou: 1, da direita; -1, da esquerda. */
  lado: -1 | 1
  semente: number
  visivel: boolean
}

/** O mesmo hash do shader original. */
function sorteio([x, y]: [number, number]) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43_758.545_312_3
  return s - Math.floor(s)
}

/** A cor média de cada bloco, da tela carregada (em cima, como object-top). */
function coresDaTela(cartao: HTMLElement) {
  const img = cartao.querySelector("img")
  if (!img?.complete || !img.naturalWidth) return null
  const tela = document.createElement("canvas")
  tela.width = COLUNAS
  tela.height = LINHAS
  const ctx = tela.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  const escala = Math.max(
    COLUNAS / img.naturalWidth,
    LINHAS / img.naturalHeight,
  )
  const largura = img.naturalWidth * escala
  ctx.drawImage(
    img,
    (COLUNAS - largura) / 2,
    0,
    largura,
    img.naturalHeight * escala,
  )
  return ctx.getImageData(0, 0, COLUNAS, LINHAS).data
}

/** Desenha os blocos com a revelação em `rev` (0 escuro, 1 tudo aberto). */
function desenhar(
  tela: HTMLCanvasElement,
  { estado, rev }: { estado: Estado; rev: number },
) {
  const ctx = tela.getContext("2d")
  if (!ctx) return
  const quadro = ctx.createImageData(COLUNAS, LINHAS)
  for (let i = 0; i < COLUNAS * LINHAS; i++) {
    const limiar =
      sorteio([
        (i % COLUNAS) + estado.semente,
        Math.floor(i / COLUNAS) + estado.semente,
      ]) *
        0.92 +
      0.04
    const k = i * 4
    const { cores } = estado
    if (limiar > rev) {
      quadro.data.set([...ESCURO, 255], k)
    } else if (rev - limiar < 0.12 && rev < 0.88 && cores) {
      const [r = 0, g = 0, b = 0] = cores.subarray(k, k + 3)
      quadro.data.set([r * 0.8, g * 0.8, b * 0.8, 217], k)
    }
  }
  ctx.putImageData(quadro, 0, 0)
}

/** Um quadro da revelação no cartão; com `rev` em 1, devolve tudo. */
type Pintar = (
  cartao: HTMLElement,
  momento: { estado: Estado; rev: number },
) => void

const pintarBlocos: Pintar = (cartao, { estado, rev }) => {
  const tela = cartao.querySelector("canvas")
  if (!tela) return
  if (rev >= 1) tela.getContext("2d")?.clearRect(0, 0, COLUNAS, LINHAS)
  else desenhar(tela, { estado, rev })
}

const pintarCom =
  (revelacao: Revelacao): Pintar =>
  (cartao, { estado, rev }) => {
    const tela = cartao.querySelector<HTMLElement>("[data-revelar]")
    if (!tela) return
    const partes = {
      luz: cartao.querySelector<HTMLElement>("[data-laser]"),
      tela,
    }
    if (rev >= 1) limpar(partes)
    else revelacao.quadro(partes, { lado: estado.lado, rev })
  }

/**
 * A cada quadro, vê quais cartões cruzaram a borda: quem entra começa a
 * revelação (com um atraso sorteado de até 120 ms, como no original); quem
 * sai fica pronto para a próxima. Os que já estão à vista quando a faixa
 * monta não se revelam (a entrada deles é o desfoque, use-entrada.ts). Sem
 * movimento ou em máquina fraca, nada disso roda.
 */
export function useRevelar({
  cartoesRef,
  faixaRef,
}: {
  cartoesRef: RefObject<(HTMLElement | null)[]>
  faixaRef: RefObject<Medidas & { pos: number }>
}) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || maquinaLeve())
      return
    const revelacao = revelacaoDoEndereco()
    const pintar = revelacao ? pintarCom(revelacao) : pintarBlocos
    const duracao = revelacao?.duracao ?? DURACAO
    const estados = new Map<number, Estado>()
    const tique = () => {
      const faixa = faixaRef.current
      const cartoes = cartoesRef.current
      const total = cartoes.length
      if (!faixa.tela || !total) return
      const agora = performance.now()
      for (const [indice, cartao] of cartoes.entries()) {
        if (!cartao) continue
        const d =
          ((((indice - faixa.pos) % total) + total * 1.5) % total) - total / 2
        const visivel = Math.abs((d * passo(faixa)) / faixa.tela) < BORDA
        const estado = estados.get(indice)
        if (!estado) {
          estados.set(indice, {
            cores: null,
            inicio: null,
            lado: 1,
            semente: Math.random() * 100,
            visivel,
          })
          continue
        }
        if (visivel && !estado.visivel) {
          estado.inicio = agora + Math.random() * 120
          estado.lado = d > 0 ? 1 : -1
          estado.cores ??= coresDaTela(cartao)
        }
        estado.visivel = visivel
        if (estado.inicio === null) continue
        const rev = Math.max((agora - estado.inicio) / duracao, 0)
        pintar(cartao, { estado, rev: Math.min(rev, 1) })
        if (rev >= 1) estado.inicio = null
      }
    }
    gsap.ticker.add(tique)
    return () => gsap.ticker.remove(tique)
  }, [cartoesRef, faixaRef])
}
