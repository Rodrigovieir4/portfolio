import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * A animação do README da página Sobre (escolhida em 29/12, mistura dos
 * mocks 1 e 5): a abertura sai como saída de terminal, o retrato sobe de
 * baixo e, na rolagem, os princípios são marcados, a trajetória ganha uma
 * linha de ponto a ponto e a stack entra item por item. Roda só com
 * movimento liberado no sistema; sem isso, a página fica parada e inteira.
 *
 * Nada muda de tamanho durante a animação: letras e palavras já estão no
 * lugar final, só invisíveis. Assim o nome (text-balance) não quebra linha
 * no meio da digitação, e o cursor, que é um pseudo-elemento da letra da
 * vez, não empurra nada.
 */

const SAIDA = "expo.out"
const VINHO = "var(--color-vinho-claro)"
const POR_LETRA = 0.035
const CURSOR = [
  "relative",
  "after:absolute",
  "after:top-0",
  "after:left-full",
  "after:text-vinho-claro",
  "after:content-['▍']",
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
    // O bloco some inteiro: a borda do cargo e o sublinhado do link
    // apareciam sozinhos antes do texto.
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

/** Os anos do texto correm a partir de 2019 até o valor certo. */
function contarAnos(alvo: HTMLElement) {
  const final = guardar(alvo)
  const estado = { t: 0 }
  gsap.to(estado, {
    duration: 1.1,
    ease: "power2.out",
    onComplete: () => {
      alvo.replaceChildren(final)
    },
    onUpdate: () => {
      alvo.replaceChildren(
        final.replaceAll(/\d{4}/g, (ano) =>
          String(Math.round(2019 + (Number(ano) - 2019) * estado.t)),
        ),
      )
    },
    t: 1,
  })
}

/** Marca a tarefa: "[ ]", depois "[x]", e o ✓ no fim, com um estalo. */
function marcar(check: HTMLElement, atraso: number) {
  gsap
    .timeline({ delay: atraso })
    .call(() => {
      check.replaceChildren("[x]")
    })
    .call(
      () => {
        check.replaceChildren("✓")
      },
      [],
      0.3,
    )
    .fromTo(
      check,
      { scale: 1.9 },
      { duration: 0.5, ease: "back.out(3)", scale: 1 },
      0.3,
    )
}

function checar(janela: Janela) {
  const tarefas = todos(janela, "check")
  for (const check of tarefas) {
    guardar(check)
    check.replaceChildren("[ ]")
    gsap.set(check, {
      display: "inline-block",
      textAlign: "center",
      width: "3ch",
    })
  }
  const itens = tarefas.map((check) => check.closest("li") ?? check)
  ScrollTrigger.batch(itens, {
    once: true,
    onEnter: (lote) =>
      lote.forEach((item, i) => {
        const check = item.querySelector<HTMLElement>('[data-md="check"]')
        if (check) marcar(check, 0.3 + i * 0.35)
      }),
    start: "top 85%",
  })
}

/** O ponto do marco: acende quando a linha chega nele. */
function acenderMarco(marco: HTMLElement) {
  gsap.set(marco, { opacity: 0.25, position: "relative" })
  const ponto = enfeite(marco, {
    background: VINHO,
    borderRadius: "9999px",
    boxShadow: `0 0 12px ${VINHO}`,
    height: "9px",
    left: "-18px",
    top: "1.6rem",
    width: "9px",
  })
  gsap.set(ponto, { scale: 0 })
  const data = um(marco, "data")
  ScrollTrigger.create({
    once: true,
    onEnter: () => {
      gsap.to(ponto, { duration: 0.5, ease: "back.out(3)", scale: 1 })
      gsap.to(marco, { duration: 0.6, opacity: 1 })
      if (data) contarAnos(data)
    },
    start: "center 70%",
    trigger: ponto,
  })
  return ponto
}

/**
 * A linha vinho da trajetória: vai do centro do primeiro ponto ao centro do
 * último e cresce com a rolagem, chegando em cada ponto junto com ele.
 */
function linhaDoTempo(janela: Janela) {
  const lista = um(janela, "trajetoria")
  const pares = todos(janela, "marco").map((marco) => ({
    marco,
    ponto: acenderMarco(marco),
  }))
  const primeiro = pares[0]
  const ultimo = pares.at(-1)
  if (!lista || !primeiro || !ultimo) return
  const linha = enfeite(lista, {
    background: VINHO,
    left: "-14px",
    transformOrigin: "top",
    width: "1px",
  })
  const centro = ({ marco, ponto }: typeof primeiro) =>
    marco.offsetTop + ponto.offsetTop + ponto.offsetHeight / 2
  // Mede de novo a cada refresh: a altura dos marcos muda com a largura.
  const medir = () => {
    const topo = centro(primeiro)
    const fim = centro(ultimo)
    Object.assign(linha.style, { height: `${fim - topo}px`, top: `${topo}px` })
    return { fim, topo }
  }
  gsap.fromTo(
    linha,
    { scaleY: 0 },
    {
      ease: "none",
      scaleY: 1,
      scrollTrigger: {
        end: () => `top+=${medir().fim} 70%`,
        invalidateOnRefresh: true,
        scrub: true,
        start: () => `top+=${medir().topo} 70%`,
        trigger: lista,
      },
    },
  )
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
  checar(janela)
  linhaDoTempo(janela)
  // Idiomas entram como a stack; princípios e grupos da stack já animam.
  const idiomas = todos(janela, "item").filter(
    (item) => !item.querySelector('[data-md="check"], [data-md="skills"]'),
  )
  emLote([...separarStack(janela), ...idiomas], {
    de: { opacity: 0, y: 10 },
    para: { opacity: 1, y: 0 },
  })
}
