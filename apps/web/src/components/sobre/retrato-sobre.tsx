"use client"

import Image from "next/image"
import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

import { RetratoAscii } from "./retrato-ascii"
import { RetratoFolha } from "./retrato-folha"
import { RetratoLanterna } from "./retrato-lanterna"
import { RetratoRelevo } from "./retrato-relevo"
import { RetratoScanner } from "./retrato-scanner"

/*
 * O retrato do Sobre e os 5 mocks interativos de 29/12 (pedido do Rodrigo:
 * "a foto pode ser muito melhor, interativa"). Com `?foto` na URL aparece
 * um painel embaixo para trocar; sem parâmetro, fica a foto de sempre.
 * Sai quando ele escolher.
 */

const TROCA = "foto:troca"
const MOCKS = [
  RetratoRelevo,
  RetratoAscii,
  RetratoScanner,
  RetratoLanterna,
  RetratoFolha,
] as const

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** `null` sem `?foto`; 0 com `?foto` vazio; 1 a 5 com o mock. */
function lerFoto() {
  const busca = new URLSearchParams(location.search)
  if (!busca.has("foto")) return null
  const valor = Number(busca.get("foto"))
  return Number.isInteger(valor) && valor >= 1 && valor <= 5 ? valor : 0
}

function trocar(valor: number) {
  const url = new URL(location.href)
  url.searchParams.set("foto", valor ? String(valor) : "")
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

export function RetratoSobre({ alt }: { alt: string }) {
  // No servidor e na hidratação sai a foto de sempre; o mock troca depois.
  const foto = useSyncExternalStore(assinar, lerFoto, () => null)
  const Mock = foto ? MOCKS[foto - 1] : undefined

  return (
    <>
      <div
        data-mov="retrato"
        data-md="retrato"
        className="relative order-2 mt-8 aspect-4/5 w-full overflow-hidden rounded-xl lg:mt-0"
      >
        {Mock ? (
          <Mock key={foto} alt={alt} />
        ) : (
          <Image
            src="/images/retrato-sobre.webp"
            alt={alt}
            fill
            quality={92}
            priority
            sizes="(min-width: 1024px) 360px, 90vw"
            className="object-cover object-top"
          />
        )}
      </div>
      {foto !== null && <Painel atual={foto} />}
    </>
  )
}

function Painel({ atual }: { atual: number }) {
  const nomes = ["atual", "relevo", "ascii", "scanner", "lanterna", "folha"]
  return (
    <div
      role="group"
      aria-label="foto"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="mr-1 text-muted-foreground">foto</span>
      {nomes.map((nome, i) => (
        <button
          key={nome}
          type="button"
          title={nome}
          aria-pressed={atual === i}
          onClick={() => trocar(i)}
          className={cn(
            "size-8 rounded-full transition-colors hover:bg-muted",
            atual === i && "bg-vinho text-foreground hover:bg-vinho",
          )}
        >
          {i || "–"}
        </button>
      ))}
    </div>
  )
}
