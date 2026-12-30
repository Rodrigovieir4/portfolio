"use client"

import { MidiaProjeto } from "@/components/projetos/midia-projeto"

import { type PropsMock, Surgir } from "../partes"
import { Midia2 } from "./midia-2"
import { Midia3 } from "./midia-3"
import { Midia4 } from "./midia-4"
import { Midia5 } from "./midia-5"
import { Midia6 } from "./midia-6"
import { Midia7 } from "./midia-7"

/** 1. A mídia da página atual (moldura, arrasto e vídeo tocando mudo). */
function Midia1({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <Surgir>
      <MidiaProjeto
        capa={projeto.capa}
        fotos={projeto.fotos}
        idioma={idioma}
        nome={projeto.nome}
        rotulos={rotulos.midia}
        video={projeto.video}
      />
    </Surgir>
  )
}

/** As versões da mídia (vídeo e telas): 1 a de hoje, 2 a 7 novas. */
export const MIDIAS = [Midia1, Midia2, Midia3, Midia4, Midia5, Midia6, Midia7]
