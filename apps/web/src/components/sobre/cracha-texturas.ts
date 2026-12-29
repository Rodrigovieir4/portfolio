/* eslint-disable no-param-reassign -- o pincel do canvas 2D só se configura
   por atribuição (font, fillStyle, textAlign). */
import * as THREE from "three"

import { corDoToken, familia } from "./cena"

/* As artes do crachá do CTA 5, desenhadas em canvas 2D com as fontes e as
 * cores do site. Frente e verso em 1024 x 1440 (a proporção do cartão). */

export interface TextosCracha {
  cargo: string
  disponivel: string
  local: string
  nome: string
}

const LARGURA = 1024
const ALTURA = 1440
const MARGEM = 88
const DOMINIO = "rodrigovsousa.dev"

function tela(largura: number, altura: number) {
  const nova = document.createElement("canvas")
  nova.width = largura
  nova.height = altura
  const pincel = nova.getContext("2d")
  if (!pincel) throw new Error("Canvas 2D indisponível")
  return { nova, pincel }
}

function textura(fonte: HTMLCanvasElement) {
  const nova = new THREE.CanvasTexture(fonte)
  nova.colorSpace = THREE.SRGBColorSpace
  nova.anisotropy = 8
  return nova
}

/** Fundo do cartão: grafite, um brilho vinho no alto e o furo do clipe. */
function fundo(pincel: CanvasRenderingContext2D) {
  pincel.fillStyle = corDoToken("card")
  pincel.fillRect(0, 0, LARGURA, ALTURA)
  const brilho = pincel.createRadialGradient(LARGURA, 0, 0, LARGURA, 0, 900)
  brilho.addColorStop(0, corDoToken("vinho"))
  brilho.addColorStop(1, "transparent")
  pincel.globalAlpha = 0.45
  pincel.fillStyle = brilho
  pincel.fillRect(0, 0, LARGURA, ALTURA)
  pincel.globalAlpha = 1
  pincel.fillStyle = corDoToken("background")
  pincel.beginPath()
  pincel.roundRect(LARGURA / 2 - 90, 56, 180, 30, 15)
  pincel.fill()
}

function laser(pincel: CanvasRenderingContext2D, y: number) {
  pincel.save()
  pincel.shadowColor = corDoToken("vinho-claro")
  pincel.shadowBlur = 24
  pincel.fillStyle = corDoToken("vinho-claro")
  pincel.fillRect(MARGEM, y, LARGURA - MARGEM * 2, 3)
  pincel.restore()
}

function escrever(
  pincel: CanvasRenderingContext2D,
  [texto, x, y]: [string, number, number],
) {
  pincel.fillText(texto, x, y)
  return x + pincel.measureText(texto).width
}

function topo(pincel: CanvasRenderingContext2D) {
  const mono = familia("--font-geist-mono")
  pincel.font = `500 44px ${mono}`
  pincel.fillStyle = corDoToken("vinho-claro")
  const x = escrever(pincel, ["❯ ", MARGEM, 220])
  pincel.fillStyle = corDoToken("foreground")
  escrever(pincel, ["rodrigo-vieira", x, 220])
}

function identidade(pincel: CanvasRenderingContext2D, textos: TextosCracha) {
  const sans = familia("--font-geist")
  const [primeiro = "", ...resto] = textos.nome.split(" ")
  pincel.fillStyle = corDoToken("foreground")
  pincel.font = `600 132px ${sans}`
  pincel.letterSpacing = "-4px"
  escrever(pincel, [primeiro, MARGEM - 6, 700])
  pincel.font = `600 92px ${sans}`
  escrever(pincel, [resto.join(" "), MARGEM - 4, 810])
  pincel.letterSpacing = "0px"
  pincel.font = `400 46px ${sans}`
  pincel.fillStyle = corDoToken("muted-foreground")
  escrever(pincel, [textos.cargo, MARGEM, 900])
}

function rodape(pincel: CanvasRenderingContext2D, textos: TextosCracha) {
  const mono = familia("--font-geist-mono")
  pincel.fillStyle = corDoToken("signal")
  pincel.beginPath()
  pincel.arc(MARGEM + 10, 1168, 10, 0, Math.PI * 2)
  pincel.fill()
  pincel.font = `400 34px ${mono}`
  pincel.fillStyle = corDoToken("foreground")
  escrever(pincel, [textos.disponivel, MARGEM + 40, 1180])
  pincel.fillStyle = corDoToken("muted-foreground")
  escrever(pincel, [textos.local, MARGEM, 1250])
  pincel.textAlign = "right"
  escrever(pincel, [DOMINIO, LARGURA - MARGEM, 1350])
  pincel.textAlign = "left"
}

export function frenteDoCracha(textos: TextosCracha) {
  const { nova, pincel } = tela(LARGURA, ALTURA)
  fundo(pincel)
  topo(pincel)
  identidade(pincel, textos)
  laser(pincel, 1010)
  rodape(pincel, textos)
  return textura(nova)
}

export function versoDoCracha() {
  const { nova, pincel } = tela(LARGURA, ALTURA)
  fundo(pincel)
  pincel.textAlign = "center"
  pincel.textBaseline = "middle"
  pincel.shadowColor = corDoToken("vinho")
  pincel.shadowBlur = 80
  pincel.fillStyle = corDoToken("vinho-claro")
  pincel.font = `500 560px ${familia("--font-geist-mono")}`
  pincel.fillText("❯", LARGURA / 2, ALTURA / 2)
  pincel.shadowBlur = 0
  pincel.fillStyle = corDoToken("muted-foreground")
  pincel.font = `400 36px ${familia("--font-geist-mono")}`
  pincel.fillText(DOMINIO, LARGURA / 2, 1330)
  return textura(nova)
}

/** A estampa do cordão, que se repete ao longo dele. */
export function estampaDoCordao() {
  const { nova, pincel } = tela(1024, 128)
  pincel.fillStyle = corDoToken("vinho")
  pincel.fillRect(0, 0, 1024, 128)
  pincel.fillStyle = corDoToken("foreground")
  pincel.font = `500 52px ${familia("--font-geist-mono")}`
  pincel.textBaseline = "middle"
  pincel.fillText("❯ RODRIGOVSOUSA.DEV", 60, 66)
  const estampa = textura(nova)
  estampa.wrapS = THREE.RepeatWrapping
  estampa.wrapT = THREE.RepeatWrapping
  return estampa
}
