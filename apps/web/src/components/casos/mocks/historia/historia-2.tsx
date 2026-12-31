"use client"

import { cn } from "@/lib/utils"

import { type PropsMock, ROTULO } from "../partes"
import { useAvanco } from "./movimento"
import { type Parte, tresPartes } from "./tres-partes"

/*
 * História 2, linha do tempo: as três partes descem por uma linha fina à
 * esquerda, que enche de laser com a rolagem; a ponta acesa desce junto e
 * cada marco acende quando ela passa. O rótulo fica na coluna da esquerda e
 * o texto na da direita, alinhados às outras seções. Calmo, a linha já vem
 * cheia e os marcos acesos.
 */

/** Distância (px) do topo da parte até o centro do marco. */
const MARCO = 8

/** Enche a linha até o avanço, move a ponta e acende os marcos passados. */
function desenhar(el: HTMLElement, avanco: number) {
  const trilho = el.querySelector<HTMLElement>("[data-trilho]")
  const cheio = el.querySelector<HTMLElement>("[data-cheio]")
  const ponta = el.querySelector<HTMLElement>("[data-ponta]")
  if (!trilho || !cheio || !ponta) return
  const y = avanco * trilho.offsetHeight
  cheio.style.transform = `scaleY(${avanco})`
  ponta.style.transform = `translateY(${y}px)`
  ponta.style.opacity = avanco > 0 && avanco < 1 ? "1" : "0"
  for (const parte of el.querySelectorAll<HTMLElement>("[data-parte]")) {
    const passou = parte.offsetTop + MARCO <= trilho.offsetTop + y + 1
    parte.dataset.passou = String(passou)
  }
}

const FAIXA = { fim: 0.6, inicio: 0.6 }

function Linha() {
  return (
    <>
      <div
        aria-hidden
        data-trilho
        className="absolute top-2 bottom-0 left-1 w-px -translate-x-1/2 bg-border lg:top-5"
      >
        <div
          data-cheio
          className="absolute inset-0 origin-top bg-linear-to-b from-vinho/40 to-vinho-claro"
        />
      </div>
      <div
        aria-hidden
        data-ponta
        className="pointer-events-none absolute top-2 left-1 z-10 size-2 -translate-1/2 rounded-full bg-vinho-claro opacity-0 luz-vinho lg:top-5"
      />
    </>
  )
}

function Marco({ parte }: { parte: Parte }) {
  return (
    <li
      data-parte
      data-passou="false"
      className="group relative grid gap-3 pl-8 lg:grid-cols-12 lg:gap-12 lg:pl-0"
    >
      <span
        aria-hidden
        className="absolute top-0.75 left-1 size-2.5 -translate-x-1/2 rounded-full bg-muted-foreground/40 transition-[background-color,box-shadow] duration-500 group-data-[passou=true]:bg-vinho-claro group-data-[passou=true]:luz-vinho-fraca lg:top-3.75"
      />
      <h2
        className={cn(
          ROTULO,
          "transition-colors duration-500 group-data-[passou=true]:text-foreground lg:col-span-3 lg:pt-3 lg:pl-8",
        )}
      >
        {parte.rotulo}
      </h2>
      <p className="max-w-3xl text-xl leading-relaxed text-pretty lg:col-span-9 lg:text-2xl lg:leading-relaxed">
        {parte.texto}
      </p>
    </li>
  )
}

export function Historia2(props: PropsMock) {
  const secao = useAvanco<HTMLElement>(desenhar, FAIXA)
  return (
    <section ref={secao} className="border-t border-border pt-10">
      {/* O relative aqui: as partes medem a altura a partir dele. */}
      <div className="relative">
        <Linha />
        <ol className="flex flex-col gap-16 md:gap-20">
          {tresPartes(props).map((parte) => (
            <Marco key={parte.chave} parte={parte} />
          ))}
        </ol>
      </div>
    </section>
  )
}
