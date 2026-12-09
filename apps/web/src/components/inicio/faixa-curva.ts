/**
 * A forma da faixa de casos, com as contas da "Image Gallery" do Jainil
 * (21st.dev), que o Rodrigo pediu igual em 09/12: lá é WebGL; aqui são as
 * mesmas medidas aplicadas em CSS. Os cartões do meio ficam altos e retos;
 * os de fora encurtam por baixo e, perto da borda da tela, a borda de cima
 * sobe, como se a faixa curvasse para a frente.
 */

/** Vão entre os cartões, em fração da largura do palco (como no original). */
const VAO = 0.0046

/** O jeito da curva; as variantes em teste mudam (galeria-variantes.ts). */
export interface Curva {
  /** Multiplica a distância ao centro: maior, a curva começa mais perto. */
  aperto: number
  /** Quanto os de fora encurtam por baixo, em fração da altura. */
  encurta: number
  /** Altura do cartão do centro sobre a largura dele. */
  proporcao: number
  /** Quanto a borda de cima sobe perto da borda da tela, idem. */
  sobe: number
}

/** As medidas do original. */
export const CURVA_PREVIA: Curva = {
  aperto: 1,
  encurta: 0.305,
  proporcao: 1.43,
  sobe: 0.068,
}

export interface Medidas {
  curva?: Curva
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
 * Onde fica um cartão a `d` posições do centro: `x` do centro dele, a altura
 * (já encurtada) e quanto cada canto de cima sobe. No celular a curva começa
 * mais perto do centro (o `uDistMul` de 1,6 do original).
 */
export function forma(d: number, medidas: Medidas) {
  const { curva = CURVA_PREVIA, largura, tela } = medidas
  const x = d * passo(medidas)
  const alto = largura * curva.proporcao
  const mul = (tela < 760 ? 1.6 : 1) * curva.aperto
  const fora = (px: number) => (Math.abs(px) / tela) * mul
  const sobe = (px: number) => curva.sobe * alto * suave([0.3, 0.45], fora(px))
  return {
    alto: alto - curva.encurta * alto * suave([0.12, 0.39], fora(x)),
    sobeD: sobe(x + largura / 2),
    sobeE: sobe(x - largura / 2),
    x,
  }
}
