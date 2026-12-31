"use client"

import { motion, useReducedMotion } from "motion/react"
import { type ReactNode, useState } from "react"

import { Ampliada } from "@/components/projetos/pagina/ampliada"
import { cn } from "@/lib/utils"

import { type PropsMock } from "../partes"
import { ALTURA, SAIDA, Tela, telasDoCaso, useLivre, VideoCaso } from "./comum"

/*
 * Mídia 3, "mosaico": uma grade que enche a largura. A tela do caso fica
 * grande, quatro telas do projeto em dois por dois ao lado e, na última,
 * quantas faltam ("+3"), que abre a galeria. O vídeo do caso, quando há,
 * vira uma coluna em pé à esquerda, na largura certa para a altura. Na
 * abertura, cada peça sobe por uma máscara, uma depois da outra.
 */

/** A tela grande e até quatro pequenas; o resto entra pelo "+N". */
const PEQUENAS = 4

function Peca({
  children,
  className,
  ordem,
}: {
  children: ReactNode
  className?: string
  ordem: number
}) {
  const reduzido = useReducedMotion()
  return (
    <motion.div
      initial={reduzido ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true }}
      transition={{ delay: 0.35 + ordem * 0.08, duration: 1, ease: SAIDA }}
      className={cn("relative aspect-16/10 lg:aspect-auto", className)}
    >
      {children}
    </motion.div>
  )
}

/** "+3" sobre a última pequena, quando há mais telas. */
function Resto({ quantas }: { quantas: number }) {
  if (quantas <= 0) return null
  return (
    <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-void/60 font-numeros text-4xl text-foreground backdrop-blur-sm transition-colors duration-500 group-hover/tela:bg-void/40">
      +{quantas}
    </span>
  )
}

export function Midia3({ caso, rotulos }: PropsMock) {
  const livre = useLivre<HTMLElement>()
  const [vez, setVez] = useState<null | number>(null)
  const telas = telasDoCaso(caso)
  if (telas.length === 0 && !caso.video) return null
  const video = caso.video ? 1 : 0
  return (
    <section
      ref={livre}
      aria-label={rotulos.midia.galeria}
      className={cn(
        "grid grid-cols-2 gap-3 lg:grid-rows-2",
        // shortcut: supõe quatro pequenas (todo projeto tem 7 telas ou mais).
        caso.video
          ? "lg:grid-cols-[calc(var(--livre,24rem)*0.8)_2fr_1fr_1fr]"
          : "lg:grid-cols-[2fr_1fr_1fr]",
        ALTURA,
      )}
    >
      {caso.video ? (
        <Peca
          ordem={0}
          className="col-span-2 overflow-hidden rounded-2xl lg:col-span-1 lg:row-span-2"
        >
          <VideoCaso video={caso.video} />
        </Peca>
      ) : null}
      {telas.slice(0, PEQUENAS + 1).map((foto, i) => (
        <Peca
          key={foto}
          ordem={video + i}
          className={i === 0 ? "col-span-2 lg:col-span-1 lg:row-span-2" : ""}
        >
          <Tela
            foto={foto}
            rotulo={`${rotulos.midia.ampliar} ${i + 1}`}
            sizes={i === 0 ? "(min-width: 1024px) 45vw, 100vw" : "25vw"}
            aoAbrir={() => setVez(i)}
            className="size-full"
          >
            {i === PEQUENAS ? <Resto quantas={telas.length - i - 1} /> : null}
          </Tela>
        </Peca>
      ))}
      <Ampliada
        fotos={telas}
        nome={caso.projeto.nome}
        rotulos={rotulos.midia}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}
