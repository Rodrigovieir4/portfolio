"use client"

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@portfolio/ui/components/dialog"
import Image from "next/image"
import { useRef, useState } from "react"

export interface RotulosMidia {
  ampliar: string
  anterior: string
  emBreve: string
  galeria: string
  legenda: string
  proxima: string
}

const SETA =
  "flex size-10 items-center justify-center rounded-full border border-border bg-background/80 font-mono text-lg backdrop-blur transition-colors hover:border-foreground/40 disabled:opacity-40"

/** A imagem ampliada, com as setas para passar sem fechar. */
function Ampliada({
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
        <div className="flex justify-center gap-3">
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.anterior}
            disabled={atual === 0}
            onClick={() => setVez(atual - 1)}
          >
            ←
          </button>
          <button
            type="button"
            className={SETA}
            aria-label={rotulos.proxima}
            disabled={atual === fotos.length - 1}
            onClick={() => setVez(atual + 1)}
          >
            →
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** As setas que passam a fileira de telas. */
function Setas({
  passar,
  rotulos,
}: {
  passar: (sentido: -1 | 1) => void
  rotulos: RotulosMidia
}) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        className={SETA}
        aria-label={rotulos.anterior}
        onClick={() => passar(-1)}
      >
        ←
      </button>
      <button
        type="button"
        className={SETA}
        aria-label={rotulos.proxima}
        onClick={() => passar(1)}
      >
        →
      </button>
    </div>
  )
}

/** Fileira de telas do projeto que rola de lado; clicar amplia. */
function Carrossel({
  fotos,
  nome,
  rotulos,
}: {
  fotos: string[]
  nome: string
  rotulos: RotulosMidia
}) {
  const trilho = useRef<HTMLUListElement>(null)
  const [vez, setVez] = useState<null | number>(null)
  const passar = (sentido: -1 | 1) => {
    const el = trilho.current
    if (el)
      el.scrollBy({ behavior: "smooth", left: sentido * el.clientWidth * 0.8 })
  }
  return (
    <section aria-label={rotulos.galeria} className="flex flex-col gap-3">
      <ul
        ref={trilho}
        className="flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto pb-2"
      >
        {fotos.map((foto, i) => (
          <li key={foto} className="h-56 shrink-0 snap-start md:h-80">
            <button
              type="button"
              aria-label={`${rotulos.ampliar} ${i + 1}`}
              onClick={() => setVez(i)}
              className="block h-full overflow-hidden rounded-xl border border-border transition-colors hover:border-foreground/40"
            >
              <Image
                src={foto}
                alt=""
                width={0}
                height={0}
                sizes="(min-width: 768px) 40vw, 80vw"
                className="h-full w-auto"
              />
            </button>
          </li>
        ))}
      </ul>
      <Setas passar={passar} rotulos={rotulos} />
      <Ampliada
        fotos={fotos}
        nome={nome}
        rotulos={rotulos}
        vez={vez}
        setVez={setVez}
      />
    </section>
  )
}

/**
 * Abre a página do projeto: o vídeo de apresentação (com som, só toca quando
 * a pessoa pede) e, embaixo, o carrossel com as telas reais do produto.
 */
export function MidiaProjeto({
  capa,
  fotos,
  idioma,
  nome,
  rotulos,
  video,
}: {
  capa?: string
  fotos: string[]
  idioma: string
  nome: string
  rotulos: RotulosMidia
  video?: string
}) {
  if (!video && fotos.length === 0) {
    return (
      <div className="mt-4 flex aspect-video w-full items-end rounded-3xl bloco-vinho p-6">
        <span className="font-mono text-sm">{rotulos.emBreve}</span>
      </div>
    )
  }
  return (
    <div className="mt-4 flex flex-col gap-6">
      {video ? (
        <video
          src={video}
          poster={capa}
          controls
          playsInline
          preload="none"
          className="aspect-video w-full rounded-3xl border border-border bg-background"
        >
          {/* Sem fala: o texto já está na tela; a legenda avisa a trilha. */}
          <track
            kind="captions"
            src={`/projetos/legenda-${idioma}.vtt`}
            srcLang={idioma}
            label={rotulos.legenda}
          />
        </video>
      ) : null}
      {fotos.length > 0 ? (
        <Carrossel fotos={fotos} nome={nome} rotulos={rotulos} />
      ) : null}
    </div>
  )
}
