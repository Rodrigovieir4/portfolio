"use client"

import Image from "next/image"
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

import { movimentoReduzido } from "./retrato-tela"

/*
 * Mock 5: os quatro retratos de estúdio de 24/11 lado a lado, como uma
 * folha de contato em fatias. A fatia sob o mouse (ou tocada) abre e as
 * outras ficam finas e apagadas. Parado, troca sozinho a cada 3 s. Mostra
 * mais de um retrato e não repete a foto da abertura.
 */

const RETRATOS = [1, 2, 3, 4].map((n) => `/images/retratos/retrato-${n}.webp`)

export function RetratoFolha({ alt }: { alt: string }) {
  const [ativo, setAtivo] = useState(0)
  const [mexendo, setMexendo] = useState(false)

  useEffect(() => {
    if (mexendo || movimentoReduzido()) return
    const id = setInterval(
      () => setAtivo((a) => (a + 1) % RETRATOS.length),
      3200,
    )
    return () => clearInterval(id)
  }, [mexendo])

  function escolher(i: number) {
    setMexendo(true)
    setAtivo(i)
  }

  return (
    <div
      className="absolute inset-0 flex gap-1"
      onPointerLeave={() => setMexendo(false)}
    >
      {RETRATOS.map((src, i) => (
        <button
          key={src}
          type="button"
          aria-label={`${alt} (${i + 1}/${RETRATOS.length})`}
          aria-pressed={ativo === i}
          onPointerEnter={() => escolher(i)}
          onFocus={() => escolher(i)}
          onClick={() => escolher(i)}
          className={cn(
            "relative h-full min-w-0 basis-0 overflow-hidden rounded-lg transition-all duration-700 ease-out-expo outline-none focus-visible:ring-2 focus-visible:ring-vinho-claro",
            ativo === i ? "grow-8" : "grow brightness-50 grayscale",
          )}
        >
          <Image
            src={src}
            alt=""
            fill
            sizes="(min-width: 1024px) 340px, 90vw"
            className="object-cover object-top"
          />
        </button>
      ))}
    </div>
  )
}
