import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"

import { digitar } from "../inicio/digitar"
import { decodificar } from "../inicio/embaralhar"

gsap.registerPlugin(ScrollTrigger, SplitText)

/*
 * Cinco jeitos de animar o README da página Sobre (mocks de 29/12, trocados
 * por ?anim=1..5 até o Rodrigo escolher). Cada um recebe a janela e acha as
 * partes pelas marcas `data-md` da página. Rodam só com movimento liberado
 * no sistema; sem isso a página fica parada e inteira.
 */

const SAIDA = "expo.out"
const VINHO = "var(--color-vinho-claro)"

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

function palavras(alvo: HTMLElement) {
  return SplitText.create(alvo, { tag: "span", type: "words" }).words
}

/** Digita o texto do elemento de novo, com um cursor vinho no fim. */
function digitarCom(alvo: HTMLElement, atraso: number) {
  const final = guardar(alvo)
  const cursor = document.createElement("span")
  cursor.setAttribute("aria-hidden", "true")
  cursor.textContent = "▍"
  cursor.style.color = VINHO
  alvo.after(cursor)
  desfazer.push(() => cursor.remove())
  const piscar = gsap.to(cursor, {
    duration: 0.5,
    ease: "steps(1)",
    opacity: 0,
    repeat: -1,
    yoyo: true,
  })
  digitar({
    aoTerminar: () =>
      gsap.delayedCall(1.4, () => {
        piscar.kill()
        cursor.remove()
      }),
    atraso,
    escrever: (texto) => {
      alvo.replaceChildren(texto)
    },
    final,
    porLetra: 0.035,
  })
}

/**
 * 1. Saída de terminal: o nome do arquivo, o título e cada "##" são
 * digitados com cursor; o texto sai palavra por palavra, como a resposta de
 * um comando; listas e retrato entram aos degraus, de cima para baixo.
 */
function terminal(janela: Janela) {
  const arquivo = um(janela, "arquivo")
  const nome = um(janela, "h1-texto")
  if (arquivo) digitarCom(arquivo, 0.1)
  if (nome) digitarCom(nome, 0.9)
  for (const titulo of todos(janela, "h2-texto")) {
    gsap.set(titulo, { visibility: "hidden" })
    aoEntrar(titulo, () => {
      gsap.set(titulo, { clearProps: "visibility" })
      digitarCom(titulo, 0)
    })
  }
  const saida = gsap.timeline({ delay: 1.7 })
  for (const bloco of todos(janela, "texto")) {
    const partes = palavras(bloco)
    // O bloco some inteiro: o sublinhado do link aparecia nos espaços.
    gsap.set([bloco, ...partes], { autoAlpha: 0 })
    saida.set(bloco, { autoAlpha: 1 })
    saida.to(partes, { autoAlpha: 1, duration: 0.01, stagger: 0.008 })
  }
  emLote([...todos(janela, "item"), ...todos(janela, "marco")], {
    de: { clipPath: "inset(0% 100% 0% 0%)" },
    para: {
      clearProps: "clipPath",
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.5,
      ease: "steps(10)",
    },
  })
  const retrato = um(janela, "retrato")
  if (!retrato) return
  gsap.fromTo(
    retrato,
    { clipPath: "inset(0% 0% 100% 0%)" },
    {
      clearProps: "clipPath",
      clipPath: "inset(0% 0% 0% 0%)",
      delay: 0.4,
      duration: 1.3,
      ease: "steps(12)",
    },
  )
}

/** A faixa de luz que varre a janela quando ela liga. */
function faixaDeLuz(janela: Janela) {
  return enfeite(janela, {
    background: `linear-gradient(to bottom, transparent, color-mix(in oklab, ${VINHO} 30%, transparent))`,
    borderBottom: `1px solid ${VINHO}`,
    boxShadow: `0 8px 28px ${VINHO}`,
    height: "7rem",
    left: "0",
    right: "0",
    top: "0",
    transform: "translateY(-100%)",
    zIndex: "10",
  })
}

/**
 * 2. Janela que liga: nasce como um risco de luz, abre como tela de tubo,
 * os três pontos acendem e uma faixa vinho varre o conteúdo de cima a baixo.
 * Ao rolar, cada "##" acende do mesmo jeito.
 */
function liga(janela: Janela) {
  const corpo = janela.lastElementChild as HTMLElement | null
  const faixa = faixaDeLuz(janela)
  const linha = gsap.timeline({ defaults: { ease: SAIDA } })
  linha.fromTo(
    janela,
    {
      filter: "brightness(3)",
      scaleX: 0.3,
      scaleY: 0.004,
      transformOrigin: "50% 180px",
    },
    { duration: 0.4, ease: "power3.out", scaleX: 1 },
  )
  linha.to(janela, { duration: 0.6, scaleY: 1 })
  linha.to(
    janela,
    {
      clearProps: "filter,transform,transformOrigin",
      duration: 0.5,
      filter: "brightness(1)",
    },
    "<",
  )
  linha.from(
    todos(janela, "ponto"),
    { duration: 0.4, ease: "back.out(3)", scale: 0, stagger: 0.08 },
    "-=0.4",
  )
  if (corpo) {
    const varrer = { duration: 1.8, ease: "power1.inOut" }
    linha.fromTo(
      corpo,
      { clipPath: "inset(0% 0% 100% 0%)" },
      { ...varrer, clearProps: "clipPath", clipPath: "inset(0% 0% 0% 0%)" },
      "-=0.2",
    )
    linha.fromTo(faixa, { top: "0%" }, { ...varrer, top: "100%" }, "<")
  }
  linha.to(faixa, { autoAlpha: 0, duration: 0.3 })
  const retrato = um(janela, "retrato")
  if (retrato) {
    linha.from(
      retrato,
      { clearProps: "filter", duration: 1.2, filter: "brightness(2.6)" },
      1.1,
    )
  }
  acenderTitulos(janela)
}

function acenderTitulos(janela: Janela) {
  for (const titulo of todos(janela, "h2")) {
    gsap.set(titulo, { opacity: 0 })
    aoEntrar(titulo, () =>
      gsap.fromTo(
        titulo,
        { filter: "brightness(3) blur(6px)", opacity: 0, scaleY: 0.2 },
        {
          clearProps: "filter,transform",
          duration: 0.6,
          ease: SAIDA,
          filter: "brightness(1) blur(0px)",
          opacity: 1,
          scaleY: 1,
        },
      ),
    )
  }
}

/** Um efeito preso à rolagem, entre dois pontos do elemento. */
function naRolagem(alvo: Element, [start, end]: [string, string]) {
  return { end, scrub: true, start, trigger: alvo }
}

/**
 * 3. Leitura guiada: o texto começa apagado e acende palavra por palavra
 * conforme a rolagem; uma linha vinho na borda da janela mostra quanto já
 * foi lido, e cada "##" brilha quando passa pelo meio da tela.
 */
function leitura(janela: Janela) {
  const progresso = enfeite(janela, {
    background: VINHO,
    bottom: "0",
    left: "0",
    top: "0",
    transformOrigin: "top",
    width: "2px",
    zIndex: "10",
  })
  gsap.fromTo(
    progresso,
    { scaleY: 0 },
    {
      ease: "none",
      scaleY: 1,
      scrollTrigger: naRolagem(janela, ["top 30%", "bottom bottom"]),
    },
  )
  const nome = um(janela, "h1")
  if (nome) gsap.from(nome, { duration: 1.2, ease: SAIDA, opacity: 0, y: 30 })
  for (const bloco of todos(janela, "texto")) {
    gsap.fromTo(
      palavras(bloco),
      { opacity: 0.14 },
      {
        ease: "none",
        opacity: 1,
        scrollTrigger: naRolagem(bloco, ["top 85%", "bottom 50%"]),
        stagger: 0.1,
      },
    )
  }
  for (const item of [...todos(janela, "item"), ...todos(janela, "marco")]) {
    gsap.fromTo(
      item,
      { opacity: 0.14 },
      {
        ease: "none",
        opacity: 1,
        scrollTrigger: naRolagem(item, ["top 90%", "top 55%"]),
      },
    )
  }
  brilhoNaRolagem(janela)
}

function brilhoNaRolagem(janela: Janela) {
  for (const marca of todos(janela, "marca")) {
    gsap.fromTo(
      marca,
      { filter: "brightness(0.5)" },
      {
        ease: "none",
        filter: "brightness(1.8)",
        scrollTrigger: naRolagem(marca, ["top 70%", "top 40%"]),
      },
    )
  }
  const retrato = um(janela, "retrato")
  if (!retrato) return
  gsap.fromTo(
    retrato,
    { objectPosition: "50% 0%" },
    {
      ease: "none",
      objectPosition: "50% 35%",
      scrollTrigger: naRolagem(retrato, ["top 60%", "bottom top"]),
    },
  )
}

/** Embaralha o texto do elemento e acerta da esquerda para a direita. */
function embaralhar(alvo: HTMLElement, atraso: number) {
  const final = guardar(alvo)
  decodificar({
    atraso,
    escrever: (texto) => {
      alvo.replaceChildren(texto)
    },
    final,
  })
}

/**
 * 4. Decodificação: nome, títulos, datas e a stack chegam embaralhados e se
 * acertam da esquerda para a direita; o texto sai do desfoque palavra por
 * palavra e o retrato liga com um tremor de sinal.
 */
function decodificacao(janela: Janela) {
  const arquivo = um(janela, "arquivo")
  const nome = um(janela, "h1-texto")
  if (arquivo) embaralhar(arquivo, 0)
  if (nome) embaralhar(nome, 0.15)
  const aoRolar = ["h2-texto", "data", "skills"].flatMap((md) =>
    todos(janela, md),
  )
  for (const alvo of aoRolar) {
    gsap.set(alvo, { visibility: "hidden" })
    aoEntrar(alvo, () => {
      gsap.set(alvo, { clearProps: "visibility" })
      embaralhar(alvo, 0)
    })
  }
  for (const bloco of todos(janela, "texto")) {
    const partes = palavras(bloco)
    gsap.set(partes, { filter: "blur(8px)", opacity: 0 })
    aoEntrar(bloco, () =>
      gsap.to(partes, {
        clearProps: "filter",
        duration: 0.7,
        ease: "power2.out",
        filter: "blur(0px)",
        opacity: 1,
        stagger: 0.008,
      }),
    )
  }
  emLote([...todos(janela, "item"), ...todos(janela, "marco")], {
    de: { opacity: 0 },
    para: { duration: 0.5, ease: "steps(5)", opacity: 1 },
  })
  tremor(um(janela, "retrato"))
}

/** O retrato liga como sinal ruim: some, treme, troca de cor e assenta. */
function tremor(retrato: HTMLElement | null) {
  if (!retrato) return
  const sinal = (
    [opacity, x]: [number, number],
    filter: string,
  ): gsap.TweenVars => ({ duration: 0.07, filter, opacity, x })
  gsap.set(retrato, { opacity: 0 })
  gsap.to(retrato, {
    clearProps: "filter,transform,opacity",
    delay: 0.3,
    keyframes: [
      sinal([1, -10], "hue-rotate(70deg) saturate(2.4)"),
      sinal([0.25, 8], "hue-rotate(0deg) saturate(1)"),
      sinal([1, -4], "hue-rotate(-50deg) saturate(2)"),
      sinal([0.6, 2], "hue-rotate(0deg) saturate(1)"),
      { duration: 0.25, opacity: 1, x: 0 },
    ],
  })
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

/** A linha vinho que desce pela trajetória, com um ponto por marco. */
function linhaDoTempo(janela: Janela) {
  const lista = um(janela, "trajetoria")
  if (!lista) return
  const linha = enfeite(lista, {
    background: VINHO,
    bottom: "0",
    left: "-14px",
    top: "0",
    transformOrigin: "top",
    width: "1px",
  })
  gsap.fromTo(
    linha,
    { scaleY: 0 },
    {
      ease: "none",
      scaleY: 1,
      scrollTrigger: naRolagem(lista, ["top 70%", "bottom 70%"]),
    },
  )
  for (const marco of todos(janela, "marco")) acenderMarco(marco)
}

function acenderMarco(marco: HTMLElement) {
  gsap.set(marco, { position: "relative" })
  const ponto = enfeite(marco, {
    background: VINHO,
    borderRadius: "9999px",
    boxShadow: `0 0 12px ${VINHO}`,
    height: "9px",
    left: "-18px",
    top: "1.6rem",
    width: "9px",
  })
  const data = um(marco, "data")
  gsap.set(ponto, { scale: 0 })
  gsap.set(marco, { opacity: 0.25 })
  ScrollTrigger.create({
    once: true,
    onEnter: () => {
      gsap.to(ponto, { duration: 0.5, ease: "back.out(3)", scale: 1 })
      gsap.to(marco, { duration: 0.6, opacity: 1 })
      if (data) contarAnos(data)
    },
    start: "top 70%",
    trigger: marco,
  })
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

/**
 * 5. Checklist e linha do tempo: cada princípio é marcado "[ ] → [x] → ✓";
 * uma linha vinho desce pela trajetória com a rolagem, cada marco acende um
 * ponto e os anos correm até a data certa; a stack entra item por item.
 */
function checklist(janela: Janela) {
  const abertura = [um(janela, "h1"), ...todos(janela, "texto")]
  emLote(
    abertura.filter((el): el is HTMLElement => el !== null),
    {
      de: { opacity: 0, y: 24 },
      para: { opacity: 1, y: 0 },
    },
  )
  const retrato = um(janela, "retrato")
  if (retrato) {
    gsap.fromTo(
      retrato,
      { clipPath: "inset(100% 0% 0% 0%)" },
      {
        clearProps: "clipPath",
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.3,
        ease: "power3.out",
      },
    )
  }
  checar(janela)
  linhaDoTempo(janela)
  emLote(separarStack(janela), {
    de: { opacity: 0, y: 10 },
    para: { opacity: 1, stagger: 0.04, y: 0 },
  })
}

export const ANIMACOES = [terminal, liga, leitura, decodificacao, checklist]
