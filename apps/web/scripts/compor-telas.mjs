/**
 * Junta prints de celular (em pé) em quadros deitados de 1600×1000, o
 * formato das cartas do baralho da mídia (16:10). Um print em pé sozinho
 * deixava a carta quase vazia; três lado a lado enchem o quadro inteiro.
 *
 * Cada tela vira uma coluna com cantos arredondados, separada da vizinha
 * por um fio do fundo do site (o `void`). Três telas cortam ~13% de baixo;
 * duas (os mapas da navegação) ficam só com a parte de cima. Rodar de novo
 * regrava os quadros. Os quadros entram em `frames` do projeto
 * (packages/content); os prints continuam na `gallery`, que é a das fotos
 * dos casos e do início.
 *
 *   bun run --filter @portfolio/web telas
 */

import { fileURLToPath } from "node:url"
import sharp from "sharp"

const PUBLICO = new URL("../public/projetos/", import.meta.url)
const caminho = (relativo) => fileURLToPath(new URL(relativo, PUBLICO))
const LARGURA = 1600
const ALTURA = 1000
const FIO = 20
const CANTO = 28
const FUNDO = "#050609"

/** projeto → quadros (cada um com os prints da galeria, em ordem). */
const QUADROS = {
  "db-connect": [
    ["01", "02", "03"],
    ["04", "05", "06"],
  ],
  esplendido: [
    ["02", "03", "04"],
    ["05", "07", "06"],
    ["08", "09", "10"],
    ["11", "12"],
  ],
}

/** Uma tela recortada na coluna, presa em cima, com os cantos redondos. */
async function coluna(arquivo, largura) {
  const mascara = Buffer.from(
    `<svg width="${largura}" height="${ALTURA}"><rect width="${largura}" height="${ALTURA}" rx="${CANTO}"/></svg>`,
  )
  return sharp(arquivo)
    .resize(largura, ALTURA, { fit: "cover", position: "top" })
    .composite([{ blend: "dest-in", input: mascara }])
    .png()
    .toBuffer()
}

async function quadro({ n, prints, projeto }) {
  const largura = Math.round(
    (LARGURA - FIO * (prints.length - 1)) / prints.length,
  )
  const colunas = await Promise.all(
    prints.map((p) => coluna(caminho(`${projeto}/galeria/${p}.webp`), largura)),
  )
  const destino = caminho(`${projeto}/galeria/quadro-${n}.webp`)
  await sharp({
    create: { background: FUNDO, channels: 3, height: ALTURA, width: LARGURA },
  })
    .composite(
      colunas.map((input, i) => ({ input, left: i * (largura + FIO), top: 0 })),
    )
    .webp({ quality: 86 })
    .toFile(destino)
  console.warn(`${projeto}/galeria/quadro-${n}.webp ← ${prints.join(", ")}`)
}

for (const [projeto, quadros] of Object.entries(QUADROS)) {
  for (const [i, prints] of quadros.entries())
    await quadro({ n: i + 1, prints, projeto })
}
