/**
 * A forma da faixa de casos, com as contas da "Image Gallery" do Jainil
 * (21st.dev), que o Rodrigo pediu igual em 09/12: lá é WebGL; aqui são as
 * mesmas medidas aplicadas em CSS. Os cartões do meio ficam altos; os de fora
 * só encurtam por baixo, com o topo alinhado (10/12: a borda de cima subindo
 * em diagonal "causava estranheza").
 */

/** Vão entre os cartões, em fração da largura do palco (como no original). */
const VAO = 0.0046
/** Altura do cartão do centro sobre a largura dele (o 1,43 do CSS). */
export const PROPORCAO = 1.43
/** Quanto os de fora encurtam por baixo, em fração da altura. */
const ENCURTA = 0.305
/** Vão entre os cartões na grade, em px. */
const VAO_GRADE = 12
/** Largura máxima da grade, a do conteúdo do site (max-w-7xl). */
const GRADE_MAX = 1280

export interface Medidas {
  /** Altura do palco, em px (a grade cabe nela). */
  altura: number
  /** Largura de um cartão, em px. */
  largura: number
  /** Largura do palco (a tela toda), em px. */
  tela: number
}

/** A curva suave de 0 a 1 entre `de` e `ate`, como o smoothstep do GLSL. */
function suave([de, ate]: [number, number], x: number) {
  const t = Math.min(1, Math.max(0, (x - de) / (ate - de)))
  return t * t * (3 - 2 * t)
}

/** De um cartão ao seguinte, em px. */
export const passo = ({ largura, tela }: Medidas) => largura + VAO * tela

/**
 * Onde fica um cartão a `d` posições do centro: `x` do centro dele, a
 * altura, já encurtada, e a `lente`, de 0 a 1, o quanto a tela dele entorta
 * perto da borda da tela (o vidro curvo do original, pedido do Rodrigo em
 * 10/12). No celular tudo começa mais perto do centro (o `uDistMul` de 1,6
 * do original).
 */
export function forma(d: number, medidas: Medidas) {
  const { largura, tela } = medidas
  const x = d * passo(medidas)
  const alto = largura * PROPORCAO
  const fora = (Math.abs(x) / tela) * (tela < 760 ? 1.6 : 1)
  return {
    alto: alto - ENCURTA * alto * suave([0.12, 0.39], fora),
    lente: suave([0.28, 0.5], fora),
    x,
  }
}

/** Quantas colunas dão o maior cartão com todos os casos no palco. */
function colunasDaGrade({
  altura,
  total,
  util,
}: Record<"altura" | "total" | "util", number>) {
  let melhor = { colunas: 1, largura: 0 }
  for (let colunas = 1; colunas <= total; colunas++) {
    const linhas = Math.ceil(total / colunas)
    const largura = Math.min(
      (util - (colunas - 1) * VAO_GRADE) / colunas,
      (altura - (linhas - 1) * VAO_GRADE) / linhas / PROPORCAO,
    )
    if (largura > melhor.largura) melhor = { colunas, largura }
  }
  return melhor
}

/**
 * A grade (o switch de carrossel e grade, 10/12, como o "List/Grid" do
 * original): todos os casos de uma vez, no maior tamanho que cabe no palco.
 * Para o cartão `indice`, devolve o centro em `x` (a partir do meio do
 * palco), o topo e a escala sobre o tamanho do carrossel.
 */
export function celula(indice: number, medidas: Medidas & { total: number }) {
  const { largura, tela, total } = medidas
  // Um vão de folga em cima e embaixo, longe do título e dos botões.
  const altura = medidas.altura - 2 * VAO_GRADE
  const util = Math.min(tela, GRADE_MAX) - (tela < 1024 ? 32 : 64)
  const grade = colunasDaGrade({ altura, total, util })
  const linhas = Math.ceil(total / grade.colunas)
  const alto = grade.largura * PROPORCAO
  const bloco = {
    altura: linhas * alto + (linhas - 1) * VAO_GRADE,
    largura: grade.colunas * (grade.largura + VAO_GRADE) - VAO_GRADE,
  }
  const coluna = indice % grade.colunas
  const linha = Math.floor(indice / grade.colunas)
  return {
    escala: grade.largura / largura,
    topo: VAO_GRADE + (altura - bloco.altura) / 2 + linha * (alto + VAO_GRADE),
    x:
      (grade.largura - bloco.largura) / 2 +
      coluna * (grade.largura + VAO_GRADE),
  }
}
