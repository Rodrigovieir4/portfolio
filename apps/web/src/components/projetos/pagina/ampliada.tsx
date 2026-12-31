"use client"

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@portfolio/ui/components/dialog"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"

/** Os rótulos da mídia, já traduzidos. */
export interface RotulosMidia {
  ampliar: string
  anterior: string
  galeria: string
  legenda: string
  proxima: string
}

/** Seta sem fundo nem borda: só o traço, que acende no hover. */
const SETA =
  "flex items-center justify-center p-2 text-foreground/60 transition-[color,opacity,translate] duration-300 ease-out-expo hover:text-foreground disabled:pointer-events-none disabled:opacity-0"

/** A imagem ampliada, com as setas para passar sem fechar. */
export function Ampliada({
  fotos,
  nome,
  rotulos,
  vez,
  setVez,
}: {
  fotos: string[]
  nome: string
  rotulos: RotulosMidia
  vez: null | number
  setVez: (v: null | number) => void
}) {
  const atual = vez ?? 0
  return (
    <Dialog
      open={vez !== null}
      onOpenChange={(aberto) => !aberto && setVez(null)}
    >
      <DialogContent className="gap-3 bg-background/95 p-3 sm:max-w-6xl">
        <DialogTitle className="font-mono text-xs text-muted-foreground">
          {nome} · {atual + 1}/{fotos.length}
        </DialogTitle>
        <div className="relative h-[75dvh] w-full">
          <Image
            src={fotos[atual] ?? ""}
            alt=""
            fill
            sizes="90vw"
            className="object-contain"
          />
        </div>
        <div className="flex justify-center gap-6">
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.anterior}
            disabled={atual === 0}
            onClick={() => setVez(atual - 1)}
          >
            <ChevronLeft aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.proxima}
            disabled={atual === fotos.length - 1}
            onClick={() => setVez(atual + 1)}
          >
            <ChevronRight aria-hidden strokeWidth={1.25} className="size-7" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
