"use client"

import { useAvanco } from "../historia/movimento"
import { type PropsMock, ROTULO } from "../partes"

/*
 * Lições 4, frase que acende: as lições num parágrafo só, em letra grande,
 * separadas pelo ❯. Com a rolagem, as palavras acendem uma a uma, da
 * primeira à última, como se o texto fosse sendo lido; as que faltam
 * esperam apagadas. Calmo, tudo aceso.
 */

/** Quanto as palavras que faltam ficam acesas. */
const APAGADA = 0.18

/** Acende as palavras até o avanço; a da fronteira acende pela metade. */
function desenhar(el: HTMLElement, avanco: number) {
  const palavras = el.querySelectorAll<HTMLElement>("[data-palavra]")
  const ate = avanco * palavras.length
  for (const [i, palavra] of palavras.entries()) {
    const luz = Math.min(Math.max(ate - i, 0), 1)
    palavra.style.opacity = String(APAGADA + (1 - APAGADA) * luz)
  }
}

const FAIXA = { fim: 0.55, inicio: 0.85 }

function Licao({ texto }: { texto: string }) {
  const [primeira, ...resto] = texto.split(" ")
  return (
    <li className="inline">
      {/* O ❯ preso à primeira palavra: nunca sobra sozinho no fim da linha. */}
      <span className="whitespace-nowrap">
        <span
          aria-hidden
          data-palavra
          className="mr-3 inline-block align-middle font-mono text-2xl text-vinho-claro md:mr-4 md:text-4xl"
        >
          ❯
        </span>
        <span data-palavra>{primeira}</span>
      </span>{" "}
      {resto.map((palavra, i) => (
        // O índice é a identidade: a mesma palavra pode repetir na frase.
        <span key={i} data-palavra>
          {palavra}{" "}
        </span>
      ))}
    </li>
  )
}

export function Licoes4({ caso, rotulos }: PropsMock) {
  const secao = useAvanco<HTMLElement>(desenhar, FAIXA)
  if (caso.licoes.length === 0) return null
  return (
    <section
      ref={secao}
      className="flex flex-col gap-10 border-t border-border pt-10"
    >
      <h2 className={ROTULO}>{rotulos.licoes}</h2>
      <ol className="max-w-6xl text-3xl leading-tight tracking-tight text-pretty md:text-5xl md:leading-tight">
        {caso.licoes.map((licao) => (
          <Licao key={licao} texto={licao} />
        ))}
      </ol>
    </section>
  )
}
