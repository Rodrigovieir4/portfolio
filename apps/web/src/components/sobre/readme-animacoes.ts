import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * A animação do README da página Sobre (escolhida em 29/12, mistura dos
 * mocks 1 e 5, ajustada no mesmo dia): a abertura sai como saída de
 * terminal, o retrato sobe de baixo e, na rolagem, os princípios sobem um a
 * um, cada marco da experiência entra como uma linha de log (risco, data
 * digitada, texto) e a stack entra item por item. A experiência é diferente
 * da home de propósito: lá é a linha com pontos. Roda só com movimento
 * liberado no sistema; sem isso, a página fica parada e inteira.
 *
 * Nada muda de tamanho durante a animação: letras e palavras já estão no
 * lugar final, só invisíveis. Assim o nome (text-balance) não quebra linha
 * no meio da digitação, e o cursor, que é um pseudo-elemento da letra da
 * vez, não empurra nada.
 */

const SAIDA = "expo.out"
const VINHO = "var(--color-vinho-claro)"
const POR_LETRA = 0.035
// Um traço fino, como o cursor de um editor (o bloco "▍" era grosso).
const CURSOR = [
  "relative",
  "after:absolute",
  "after:inset-y-0",
  "after:left-full",
  "after:ml-0.5",
  "after:w-0.5",
  "after:bg-vinho-claro",
]

type Janela = HTMLElement
type Lote = { de: gsap.TweenVars; para: gsap.TweenVars }

/*
 * O que o GSAP não desfaz sozinho: texto trocado e enfeites criados. A
 * limpeza devolve os nós originais do React, senão a segunda rodada do
 * efeito (no dev, ou ao trocar de rota) leria o texto já apagado.
 */
const desfazer: (() => void)[] = []

/** Devolve o README ao que o React montou. */
export function limparReadme() {
  for (const passo of desfazer.splice(0).reverse()) passo()
}

/** Guarda os filhos do elemento antes de trocar o texto dele. */
function guardar(alvo: HTMLElement) {
  const nos = [...alvo.childNodes]
  desfazer.push(() => alvo.replaceChildren(...nos))
  return alvo.textContent ?? ""
}

function um(janela: Janela, md: string) {
  return janela.querySelector<HTMLElement>(`[data-md="${md}"]`)
}

function todos(janela: Janela, md: string) {
  return [...janela.querySelectorAll<HTMLElement>(`[data-md="${md}"]`)]
}

/** Roda uma vez, quando o elemento entra na tela (na hora, se já estiver). */
function aoEntrar(alvo: Element, acao: () => void) {
  ScrollTrigger.create({
    once: true,
    onEnter: acao,
    start: "top 88%",
    trigger: alvo,
  })
}

/** Entradas em lote: quem chega junto entra em sequência. */
function emLote(itens: HTMLElement[], { de, para }: Lote) {
  if (itens.length === 0) return
  gsap.set(itens, de)
  ScrollTrigger.batch(itens, {
    once: true,
    // Se a rolagem pular muitos itens de uma vez, a fila não passa de ~0,6 s.
    onEnter: (lote) =>
      gsap.to(lote, {
        duration: 0.9,
        ease: SAIDA,
        stagger: Math.min(0.1, 0.6 / lote.length),
        ...para,
      }),
    start: "top 90%",
  })
}

/** Um elemento só de enfeite, posicionado dentro de outro. */
function enfeite(pai: HTMLElement, estilo: Partial<CSSStyleDeclaration>) {
  const el = document.createElement("span")
  el.setAttribute("aria-hidden", "true")
  Object.assign(el.style, {
    pointerEvents: "none",
    position: "absolute",
    ...estilo,
  })
  pai.append(el)
  desfazer.push(() => el.remove())
  return el
}

/**
 * Digita o texto do elemento: as letras aparecem uma a uma, com o cursor
 * vinho na letra da vez, que pisca um pouco no fim e some.
 */
function digitar(alvo: HTMLElement, atraso: number) {
  const letras = SplitText.create(alvo, {
    tag: "span",
    type: "words,chars",
  }).chars as HTMLElement[]
  let comCursor: HTMLElement | undefined
  const cursorEm = (letra?: HTMLElement) => {
    comCursor?.classList.remove(...CURSOR, "after:animate-pulse")
    letra?.classList.add(...CURSOR)
    comCursor = letra
  }
  gsap.set(letras, { autoAlpha: 0 })
  const linha = gsap.timeline({ delay: atraso })
  letras.forEach((letra, i) => {
    linha.set(letra, { autoAlpha: 1 }, i * POR_LETRA)
    linha.call(cursorEm, [letra], i * POR_LETRA)
  })
  linha.call(() => comCursor?.classList.add("after:animate-pulse"))
  linha.call(cursorEm, [undefined], "+=1.4")
  return linha
}

/** O texto sai palavra por palavra, um bloco depois do outro. */
function saidaDeTerminal(janela: Janela, atraso: number) {
  const saida = gsap.timeline({ delay: atraso })
  for (const bloco of todos(janela, "texto")) {
    const partes = SplitText.create(bloco, { tag: "span", type: "words" }).words
    // O bloco some inteiro: o sublinhado do link aparecia sozinho antes.
    gsap.set([bloco, ...partes], { autoAlpha: 0 })
    saida.set(bloco, { autoAlpha: 1 })
    saida.to(partes, { autoAlpha: 1, duration: 0.01, stagger: 0.008 })
  }
}

/** Cada "##" é digitado quando chega na tela. */
function titulosDigitados(janela: Janela) {
  for (const titulo of todos(janela, "h2-texto")) {
    const linha = digitar(titulo, 0).pause()
    aoEntrar(titulo, () => linha.play())
  }
}

/** O retrato sobe de baixo, como uma cortina que abre. */
function retrato(janela: Janela) {
  const foto = um(janela, "retrato")
  if (!foto) return
  gsap.set(foto, { clipPath: "inset(100% 0% 0% 0%)" })
  aoEntrar(foto, () =>
    gsap.to(foto, {
      clearProps: "clipPath",
      clipPath: "inset(0% 0% 0% 0%)",
      delay: 0.3,
      duration: 1.3,
      ease: "power3.out",
    }),
  )
}

/** Os princípios sobem um a um, saindo do desfoque; o ✓ estala depois. */
function principios(janela: Janela) {
  const itens = todos(janela, "check").flatMap((check) => {
    const item = check.closest("li")
    return item ? [{ check, item }] : []
  })
  if (itens.length === 0) return
  gsap.set(
    itens.map(({ item }) => item),
    { filter: "blur(6px)", opacity: 0, y: 14 },
  )
  gsap.set(
    itens.map(({ check }) => check),
    { display: "inline-block", scale: 0 },
  )
  ScrollTrigger.batch(
    itens.map(({ item }) => item),
    {
      once: true,
      onEnter: (lote) => {
        const linha = gsap.timeline()
        linha.to(lote, {
          clearProps: "filter",
          duration: 0.8,
          ease: SAIDA,
          filter: "blur(0px)",
          opacity: 1,
          stagger: 0.12,
          y: 0,
        })
        const marcas = lote.flatMap((item) => [
          ...item.querySelectorAll('[data-md="check"]'),
        ])
        linha.to(
          marcas,
          { duration: 0.45, ease: "back.out(3)", scale: 1, stagger: 0.12 },
          0.3,
        )
      },
      start: "top 88%",
    },
  )
}

/**
 * Cada marco entra como uma linha de log: um risco vinho corre o separador
 * da esquerda para a direita e apaga, a data é digitada e o texto sobe.
 */
function trajetoria(janela: Janela) {
  for (const marco of todos(janela, "marco")) {
    // Antes do risco, que vira o último filho do marco.
    const texto = marco.lastElementChild
    gsap.set(marco, { position: "relative" })
    const risco = enfeite(marco, {
      background: VINHO,
      height: "1px",
      left: "0",
      right: "0",
      top: "-1px",
      transformOrigin: "left",
    })
    gsap.set(risco, { scaleX: 0 })
    const data = um(marco, "data")
    const digitacao = data ? digitar(data, 0.2).pause() : undefined
    if (texto) gsap.set(texto, { opacity: 0, y: 12 })
    aoEntrar(marco, () => {
      digitacao?.play()
      const linha = gsap.timeline()
      linha.to(risco, { duration: 0.6, ease: "power3.inOut", scaleX: 1 })
      linha.to(risco, { duration: 0.8, opacity: 0 }, "+=0.3")
      if (texto) {
        linha.to(texto, { duration: 0.8, ease: SAIDA, opacity: 1, y: 0 }, 0.3)
      }
    })
  }
}

/** A stack vira itens soltos, para entrar um por um. */
function separarStack(janela: Janela) {
  return todos(janela, "skills").flatMap((lista) => {
    const nomes = guardar(lista).split(", ")
    lista.replaceChildren()
    return nomes.map((nome, i) => {
      const item = document.createElement("span")
      item.textContent = i < nomes.length - 1 ? `${nome},` : nome
      Object.assign(item.style, {
        display: "inline-block",
        marginRight: "0.3em",
      })
      lista.append(item)
      return item
    })
  })
}

export function animarReadme(janela: Janela) {
  const arquivo = um(janela, "arquivo")
  const nome = um(janela, "h1-texto")
  if (arquivo) digitar(arquivo, 0.1)
  if (nome) digitar(nome, 0.5)
  saidaDeTerminal(janela, 1.4)
  retrato(janela)
  titulosDigitados(janela)
  principios(janela)
  trajetoria(janela)
  // Formação e idiomas entram como a stack; princípios e grupos já animam.
  const soltos = todos(janela, "item").filter(
    (item) => !item.querySelector('[data-md="check"], [data-md="skills"]'),
  )
  emLote([...separarStack(janela), ...soltos], {
    de: { opacity: 0, y: 10 },
    para: { opacity: 1, y: 0 },
  })
}
