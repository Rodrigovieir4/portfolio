"use client"

import gsap from "gsap"
import { useInView } from "motion/react"
import { useEffect, useRef, useSyncExternalStore } from "react"

import { digitar } from "@/components/inicio/digitar"
import { decodificar } from "@/components/inicio/embaralhar"

import { Secao } from "../mock-cinema"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Destaques 5, "terminal" (30/12): os destaques saem como a resposta de
 * um comando. O topo da página já fez `cd projetos/<slug>`; aqui o prompt
 * digita `cat destaques.md` (o nome vem do rótulo, então muda com o
 * idioma) e cada linha da saída se decifra, uma depois da outra, com o `+`
 * em vinho na frente. No fim, um prompt novo com o cursor piscando. Sem
 * movimento, tudo já aparece escrito.
 */

const nadaMuda = () => () => {}

/** Movimento permitido; no servidor, não (tudo parado e visível). */
function useMovimento() {
  return useSyncExternalStore(
    nadaMuda,
    () => matchMedia("(prefers-reduced-motion: no-preference)").matches,
    () => false,
  )
}

/** "Destaques" vira `destaques.md`; "Destacados", `destacados.md`. */
function arquivo(rotulo: string) {
  const nome = rotulo.normalize("NFD").replaceAll(/\p{M}/gu, "").toLowerCase()
  return `${nome.replaceAll(/\s+/g, "-")}.md`
}

interface Pecas {
  comando: HTMLElement
  cursor: HTMLElement
  fim: HTMLElement
  linhas: HTMLElement[]
}

function pecas(raiz: HTMLElement): null | Pecas {
  const achar = (nome: string) =>
    raiz.querySelector<HTMLElement>(`[data-${nome}]`)
  const [comando, cursor, fim] = [
    achar("comando"),
    achar("cursor"),
    achar("fim"),
  ]
  if (!comando || !cursor || !fim) return null
  const linhas = [...raiz.querySelectorAll<HTMLElement>("[data-linha]")]
  return { comando, cursor, fim, linhas }
}

/** Antes de entrar na tela: só o prompt, à espera do comando. */
function esconder(p: Pecas) {
  p.comando.replaceChildren()
  p.cursor.toggleAttribute("hidden", false)
  p.fim.toggleAttribute("hidden", true)
  for (const linha of p.linhas) linha.toggleAttribute("data-oculta", true)
}

/** Tudo escrito, como sem movimento (e se a página sair no meio). */
function mostrar(p: Pecas, comando: string) {
  p.comando.replaceChildren(comando)
  p.cursor.toggleAttribute("hidden", true)
  p.fim.toggleAttribute("hidden", false)
  for (const linha of p.linhas) {
    linha.toggleAttribute("data-oculta", false)
    linha.toggleAttribute("data-decifrando", false)
  }
}

/** Decifra uma linha da saída: aparece embaralhada e assenta. */
function decifrar(linha: HTMLElement) {
  const falso = linha.querySelector("[data-falso]")
  return decodificar({
    atraso: 0,
    escrever: (texto) => falso?.replaceChildren(texto),
    final: linha.dataset.linha ?? "",
  })
}

/** Digita o comando, "aperta enter" e decifra a saída linha a linha. */
function rodar(p: Pecas, comando: string) {
  const tl = gsap.timeline({ delay: 0.2 })
  tl.add(
    digitar({
      escrever: (texto) => p.comando.replaceChildren(texto),
      final: comando,
      porLetra: 0.05,
    }),
  )
  tl.call(() => p.cursor.toggleAttribute("hidden", true), [], "+=0.35")
  for (const [i, linha] of p.linhas.entries()) {
    // Cada linha começa antes de a anterior assentar, como uma saída rápida.
    tl.call(
      () => {
        linha.toggleAttribute("data-oculta", false)
        linha.toggleAttribute("data-decifrando", true)
      },
      [],
      i === 0 ? ">0.05" : ">-0.62",
    )
    tl.add(decifrar(linha), "<")
    tl.call(() => linha.toggleAttribute("data-decifrando", false))
  }
  tl.call(() => p.fim.toggleAttribute("hidden", false), [], "+=0.15")
  return tl
}

/** Liga a coreografia quando a seção entra na tela. */
function useTerminal(comando: string) {
  const raiz = useRef<HTMLDivElement>(null)
  const movimento = useMovimento()
  const visto = useInView(raiz, { margin: "0px 0px -25% 0px", once: true })
  useEffect(() => {
    const p = raiz.current ? pecas(raiz.current) : null
    if (!p || !movimento) return
    esconder(p)
    const tl = visto ? rodar(p, comando) : null
    return () => {
      tl?.kill()
      mostrar(p, comando)
    }
  }, [comando, movimento, visto])
  return raiz
}

/** O `❯` e o que vem depois dele, na mesma grade das linhas da saída. */
const LINHA = "grid grid-cols-[1.75rem_1fr] items-baseline"

function Saida({ item }: { item: string }) {
  return (
    <li
      data-linha={item}
      className={`group ${LINHA} transition-opacity duration-300 data-oculta:opacity-0`}
    >
      <span aria-hidden className="font-mono text-sm text-vinho-claro">
        +
      </span>
      <span className="relative overflow-hidden text-xl leading-snug tracking-tight text-pretty md:text-2xl">
        <span className="group-data-decifrando:text-transparent">{item}</span>
        {/* As letras embaralhadas passam por cima; o texto segura a altura. */}
        <span
          aria-hidden
          data-falso
          className="invisible absolute inset-0 group-data-decifrando:visible"
        />
      </span>
    </li>
  )
}

export function Destaques5({ projeto, rotulos }: PropsMock) {
  const comando = `cat ${arquivo(rotulos.destaques)}`
  const raiz = useTerminal(comando)
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.destaques}</h2>}>
      <div ref={raiz} className="flex flex-col gap-6">
        <p aria-hidden className={`${LINHA} font-mono text-sm`}>
          <span className="text-vinho-claro">❯</span>
          <span className="text-muted-foreground">
            <span data-comando>{comando}</span>
            <span
              data-cursor
              hidden
              className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-vinho-claro"
            />
          </span>
        </p>
        <ul className="flex flex-col gap-4 md:gap-6">
          {projeto.destaques.map((item) => (
            <Saida key={item} item={item} />
          ))}
        </ul>
        <p data-fim aria-hidden className={`${LINHA} font-mono text-sm`}>
          <span className="text-vinho-claro">❯</span>
          <span className="inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-vinho-claro motion-safe:cursor-terminal" />
        </p>
      </div>
    </Secao>
  )
}
