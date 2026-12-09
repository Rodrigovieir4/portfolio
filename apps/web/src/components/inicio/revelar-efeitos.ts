/**
 * Outros jeitos de um cartão se revelar ao entrar pela borda da galeria de
 * casos, para o Rodrigo comparar com os blocos da prévia (09/12: "a direita
 * faz meio que um glitch; quero outros efeitos"). Troca pelo endereço:
 * `?revelar=laser`, `desfoque`, `cortina`, `acender` ou `virar`; sem nada,
 * os blocos. Junta com `?galeria=`. Escolhido um, os outros saem.
 *
 * Cada efeito escreve, a cada quadro, no invólucro da tela (`data-revelar`)
 * e, no laser, na linha de luz (`data-laser`); `rev` vai de 0 a 1 e `lado` é
 * de onde o cartão veio (1, da direita; -1, da esquerda).
 */

export interface PartesRevelar {
  luz: HTMLElement | null
  tela: HTMLElement
}

interface Momento {
  lado: -1 | 1
  rev: number
}

export interface Revelacao {
  /** Quanto dura, em ms. */
  duracao: number
  quadro: (partes: PartesRevelar, momento: Momento) => void
}

/** Sai rápido e assenta devagar. */
const suave = (t: number) => 1 - (1 - t) ** 3
const entre = (t: number, [de, ate]: [number, number]) =>
  Math.min(1, Math.max(0, (t - de) / (ate - de)))

/** Devolve a tela ao normal quando a revelação acaba. */
export function limpar({ luz, tela }: PartesRevelar) {
  const no = tela
  no.style.clipPath = ""
  no.style.filter = ""
  no.style.opacity = ""
  no.style.transform = ""
  no.style.transformOrigin = ""
  const linha = luz
  if (linha) linha.style.opacity = "0"
}

/**
 * Laser: como o painel do sobre, uma linha vinho cruza o meio do cartão e a
 * tela abre a partir dela, para cima e para baixo.
 */
const laser: Revelacao = {
  duracao: 900,
  quadro: ({ luz, tela }, { rev }) => {
    const risca = suave(entre(rev, [0, 0.3]))
    const abre = suave(entre(rev, [0.2, 1]))
    const corte = ((1 - abre) * 50).toFixed(2)
    const no = tela
    no.style.clipPath = `inset(${corte}% 0 ${corte}% 0)`
    const linha = luz
    if (!linha) return
    linha.style.opacity = String(1 - entre(rev, [0.6, 1]))
    linha.style.transform = `scaleX(${risca})`
  },
}

/** Desfoque: o mesmo da entrada, a tela sai de um borrão claro e grande. */
const desfoque: Revelacao = {
  duracao: 900,
  quadro: ({ tela }, { rev }) => {
    const e = suave(rev)
    const no = tela
    no.style.opacity = String(Math.min(1, rev * 2.5))
    no.style.filter = `blur(${((1 - e) * 18).toFixed(2)}px)`
    no.style.transform = `scale(${1.15 - 0.15 * e})`
  },
}

/** Cortina: a tela abre a partir da borda que vem na frente. */
const cortina: Revelacao = {
  duracao: 800,
  quadro: ({ tela }, { lado, rev }) => {
    const resto = ((1 - suave(rev)) * 100).toFixed(2)
    const no = tela
    no.style.clipPath =
      lado > 0 ? `inset(0 ${resto}% 0 0)` : `inset(0 0 0 ${resto}%)`
  },
}

/** Acender: a tela sai do escuro e de perto, como um corte de cinema. */
const acender: Revelacao = {
  duracao: 1100,
  quadro: ({ tela }, { rev }) => {
    const e = suave(rev)
    const no = tela
    no.style.filter = `brightness(${(0.1 + 0.9 * e).toFixed(3)}) saturate(${e.toFixed(3)})`
    no.style.transform = `scale(${1.4 - 0.4 * e})`
  },
}

/** Virar: a tela gira de lado, presa na borda que vem na frente. */
const virar: Revelacao = {
  duracao: 900,
  quadro: ({ tela }, { lado, rev }) => {
    const e = suave(rev)
    const no = tela
    no.style.transformOrigin = lado > 0 ? "left center" : "right center"
    no.style.transform = `perspective(900px) rotateY(${lado * (1 - e) * 75}deg)`
    no.style.filter = `brightness(${(0.35 + 0.65 * e).toFixed(3)})`
  },
}

const REVELACOES = { acender, cortina, desfoque, laser, virar }

/** A revelação pedida pelo endereço; `null` são os blocos da prévia. */
export function revelacaoDoEndereco(): null | Revelacao {
  const pedida = new URLSearchParams(location.search).get("revelar") ?? ""
  return pedida in REVELACOES
    ? REVELACOES[pedida as keyof typeof REVELACOES]
    : null
}
