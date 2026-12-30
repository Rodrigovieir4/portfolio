"use client"

import gsap from "gsap"
import { useInView } from "motion/react"
import { useEffect, useRef } from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Comando } from "@/components/inicio/comando"
import { digitar } from "@/components/inicio/digitar"
import { decodificar } from "@/components/inicio/embaralhar"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"

/*
 * Casos 4, "terminal" (30/12): a seção é uma linha de terminal. Quando entra
 * na tela, `ls casos/{slug}` se digita e a saída vem como um log em mono,
 * uma linha por caso (data, título e o primeiro número), em colunas
 * alinhadas; cada linha chega embaralhada e assenta, uma depois da outra.
 * No hover ou no foco, o `❯` aparece na frente, como o ponteiro do fzf, a
 * linha acende em vinho e o laser corre embaixo. Rima com o `cd ../` do
 * próximo projeto logo abaixo: a página fecha como uma sessão de terminal.
 * Sem movimento (ou em máquina fraca), tudo já chega escrito.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

/**
 * Um texto que embaralha: a cópia invisível segura o lugar (em mono, o
 * embaralhado tem a mesma largura), a de cima troca as letras e o leitor
 * de tela lê o texto certo o tempo todo.
 */
function Celula({ className, texto }: { className?: string; texto: string }) {
  return (
    <span className={cn("relative min-w-0", className)}>
      <span aria-hidden className="invisible block">
        {texto}
      </span>
      <span aria-hidden data-final={texto} className="absolute inset-0">
        {texto}
      </span>
      <span className="sr-only">{texto}</span>
    </span>
  )
}

/** Uma linha do log: na tela larga, as colunas vêm da grade da lista. */
function Linha({ caso }: { caso: CasoCartao }) {
  const metrica = caso.metricas[0]
  return (
    <li className="lg:col-span-full lg:grid lg:grid-cols-subgrid">
      <Link
        data-linha
        href={{ params: { slug: caso.slug }, pathname: "/casos/[slug]" }}
        className="group relative grid grid-cols-[2ch_minmax(0,1fr)] items-baseline gap-y-1 py-3 lg:col-span-full lg:grid-cols-subgrid"
      >
        <span
          aria-hidden
          className="-translate-x-1 text-vinho-claro opacity-0 transition-[opacity,translate] duration-300 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none lg:col-start-1 lg:row-start-1"
        >
          ❯
        </span>
        <Celula
          texto={caso.titulo}
          className="col-start-2 text-foreground transition-colors duration-300 group-hover:text-vinho-claro group-focus-visible:text-vinho-claro lg:col-start-3 lg:row-start-1 lg:mr-12"
        />
        <span className="col-start-2 flex gap-x-3 text-xs text-muted-foreground transition-colors duration-300 group-hover:text-vinho-claro/80 group-focus-visible:text-vinho-claro/80 lg:contents lg:text-sm">
          <Celula
            texto={caso.data}
            className="shrink-0 whitespace-nowrap lg:col-start-2 lg:row-start-1 lg:mr-10"
          />
          {metrica ? (
            <>
              <Celula
                texto={metrica.valor}
                className="shrink-0 whitespace-nowrap text-foreground/80 tabular-nums group-hover:text-vinho-claro group-focus-visible:text-vinho-claro lg:col-start-4 lg:row-start-1 lg:mr-3 lg:text-right"
              />
              <Celula
                texto={metrica.rotulo}
                className="lg:col-start-5 lg:row-start-1 [&>span]:truncate"
              />
            </>
          ) : null}
        </span>
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
        />
      </Link>
    </li>
  )
}

/**
 * Digita o comando e, logo depois, decifra as linhas em sequência quando a
 * seção entra na tela. Até lá, comando e linhas esperam vazios (o HTML
 * chega inteiro, para quem não roda o script).
 */
function useSaida() {
  const raiz = useRef<HTMLElement>(null)
  const visto = useInView(raiz, { margin: "0px 0px -15% 0px", once: true })
  useEffect(() => {
    const el = raiz.current
    const comando = el?.querySelector<HTMLElement>("[data-texto]")
    if (!el || !comando || matchMedia(PARADO).matches || maquinaLeve()) return
    const texto = comando.dataset.texto ?? ""
    const linhas = [...el.querySelectorAll("[data-linha]")].map((linha) => [
      ...linha.querySelectorAll<HTMLElement>("[data-final]"),
    ])
    const celulas = linhas.flat()
    comando.textContent = ""
    for (const celula of celulas) celula.textContent = ""
    if (!visto) return
    const tempo = gsap.timeline().add(
      digitar({
        atraso: 0.15,
        escrever: (parcial) => {
          comando.textContent = parcial
        },
        final: texto,
        porLetra: 0.045,
      }),
    )
    tempo.addLabel("saida", "+=0.2")
    const cursor = el.querySelector("[data-cursor-comando]")
    tempo.call(() => cursor?.classList.add("cursor-terminal"), [], "saida")
    for (const [i, linha] of linhas.entries()) {
      for (const celula of linha) {
        const decifrar = decodificar({
          atraso: 0,
          escrever: (parcial) => {
            celula.textContent = parcial
          },
          final: celula.dataset.final ?? "",
        })
        tempo.add(decifrar, `saida+=${i * 0.11}`)
      }
    }
    return () => {
      tempo.kill()
      comando.textContent = texto
      for (const celula of celulas) {
        celula.textContent = celula.dataset.final ?? ""
      }
    }
  }, [visto])
  return raiz
}

export function Casos4({ projeto, rotulos }: PropsMock) {
  const raiz = useSaida()
  if (projeto.casos.length === 0) return null
  return (
    <section
      ref={raiz}
      className="flex flex-col gap-8 border-t border-border pt-10"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <Comando manual texto={`ls casos/${projeto.slug}`} />
        <h2 className={ROTULO}>{rotulos.casos}</h2>
      </div>
      <ul className="flex flex-col font-mono text-sm lg:grid lg:grid-cols-[2ch_auto_auto_auto_minmax(0,1fr)] lg:text-base">
        {projeto.casos.map((caso) => (
          <Linha key={caso.slug} caso={caso} />
        ))}
      </ul>
    </section>
  )
}
