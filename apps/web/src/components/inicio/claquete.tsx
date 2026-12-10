import type { ReactNode } from "react"

import { Plus } from "lucide-react"
import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/**
 * Sigla de cinema do projeto, no jeito da "Image Gallery" (HLO SILK, GLT
 * PRFL): maiúsculas, sem acento; cada palavra com mais de 3 letras perde as
 * vogais depois da primeira letra e as letras repetidas, até 4 letras.
 * "CS2 Cortex" vira "CS2 CRTX"; "DB Store", "DB STR"; "Daisy", "DSY".
 */
export function sigla(nome: string) {
  return nome
    .toUpperCase()
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .split(/\s+/)
    .map((palavra) =>
      palavra.length <= 3
        ? palavra
        : `${palavra[0]}${palavra.slice(1).replaceAll(/[AEIOU]/g, "")}`
            .replaceAll(/(.)\1+/g, "$1")
            .slice(0, 4),
    )
    .join(" ")
}

const dois = (n: number) => String(n).padStart(2, "0")

/** Um timecode de mentira, fixo por cartão: 00:MM:SS:QQ, a 24 quadros. */
export const timecode = (indice: number) =>
  `00:${dois(Math.floor(indice / 4))}:${dois((indice * 17 + 8) % 60)}:${dois((indice * 7 + 3) % 24)}`

const VISORES = ["visor", "rec", "claquete", "pelicula", "creditos"] as const
type TipoVisor = (typeof VISORES)[number]

const lerVisor = (): TipoVisor => {
  const pedido = new URLSearchParams(location.search).get("visor")
  return VISORES.find((visor) => visor === pedido) ?? "visor"
}

const assinar = (avisar: () => void) => {
  addEventListener("popstate", avisar)
  return () => removeEventListener("popstate", avisar)
}

// shortcut: o visor sai do `?visor=` só para o Rodrigo comparar os mocks;
// quando ele escolher, fica só a variante eleita e isto some.
const useVisor = () =>
  useSyncExternalStore(assinar, lerVisor, (): TipoVisor => "visor")

interface Props {
  /** Posição na faixa, do zero: dá o timecode e os números da claquete. */
  indice: number
  projeto: string
  stack: string
}

/** O que só aparece fora do centro: no do centro, número e legenda mandam. */
function Fora({ children }: { children: ReactNode }) {
  return (
    <span className="absolute inset-0 transition-opacity duration-500 group-data-[ativo=true]:opacity-0">
      {children}
    </span>
  )
}

/** Faixas escuras leves em cima e embaixo, como letterbox. */
function Faixas() {
  return (
    <>
      <span className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background/90 via-background/45 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background/90 via-background/45 to-transparent" />
    </>
  )
}

const CRUZES = [
  "top-2 left-2",
  "top-2 right-2",
  "bottom-2 left-2",
  "bottom-2 right-2",
]

/** A: cruzes de enquadramento nos cantos, sigla em cima, timecode embaixo. */
function Enquadro({ indice, projeto }: Props) {
  return (
    <>
      {CRUZES.map((canto) => (
        <Plus
          key={canto}
          strokeWidth={1.5}
          className={cn(
            "absolute size-2.5 opacity-60 mix-blend-difference",
            canto,
          )}
        />
      ))}
      <Fora>
        <Faixas />
        <span className="absolute top-5 right-6 opacity-80">
          {sigla(projeto)}
        </span>
        <span className="absolute right-6 bottom-5 tabular-nums opacity-60">
          {timecode(indice)}
        </span>
      </Fora>
    </>
  )
}

const CANTONEIRAS = [
  "top-3 left-3 border-t border-l",
  "top-3 right-3 border-t border-r",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
]

/** B: visor de câmera gravando, com cantoneiras, REC piscando e mira. */
function Gravando({ indice, projeto }: Props) {
  return (
    <>
      {CANTONEIRAS.map((canto) => (
        <span
          key={canto}
          className={cn(
            "absolute size-5 border-foreground/70 mix-blend-difference",
            canto,
          )}
        />
      ))}
      <Fora>
        <Faixas />
        <span className="absolute top-5 left-6 flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-vinho-claro motion-safe:animate-pulse" />
          REC
        </span>
        <span className="absolute top-5 right-6 opacity-70">4K · 24P</span>
        <span className="absolute bottom-5 left-6 tabular-nums opacity-70">
          {timecode(indice)}
        </span>
        <span className="absolute right-6 bottom-5 opacity-70">
          {sigla(projeto)}
        </span>
        <Plus
          strokeWidth={1}
          className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 opacity-40 mix-blend-difference"
        />
      </Fora>
    </>
  )
}

const LISTRAS = Array.from({ length: 9 }, (_, i) => i)

function Celula({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <span className="flex flex-col gap-0.5 px-3 py-2">
      <span className="opacity-50">{rotulo}</span>
      <span className="tabular-nums">{valor}</span>
    </span>
  )
}

/** C: a claquete de filmagem, com listras, cena, take e a sigla. */
function Prancheta({ indice, projeto }: Props) {
  return (
    <Fora>
      <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-background/80 to-transparent" />
      <span className="absolute inset-x-5 bottom-5 overflow-hidden rounded-sm bg-background/85 ring-1 ring-foreground/25">
        <span className="flex h-2.5">
          {LISTRAS.map((listra) => (
            <span
              key={listra}
              className={cn(
                "flex-1 -skew-x-12",
                listra % 2 ? "bg-background" : "bg-foreground/80",
              )}
            />
          ))}
        </span>
        <span className="grid grid-cols-3 divide-x divide-foreground/20 border-y border-foreground/20">
          <Celula rotulo="SC" valor={dois(indice + 1)} />
          <Celula rotulo="TK" valor={String(((indice * 3) % 4) + 1)} />
          <Celula rotulo="FPS" valor="24" />
        </span>
        <span className="block px-3 py-2 opacity-80">{sigla(projeto)}</span>
      </span>
    </Fora>
  )
}

const FUROS = Array.from({ length: 12 }, (_, i) => i)

function Furos({ lado }: { lado: string }) {
  return (
    <span
      className={cn(
        "absolute inset-y-0 flex w-5 flex-col items-center justify-around bg-background/75 py-1",
        lado,
      )}
    >
      {FUROS.map((furo) => (
        <span key={furo} className="h-2 w-2.5 rounded-xs bg-foreground/25" />
      ))}
    </span>
  )
}

/** D: o quadro na película, com furos nas bordas e o código na margem. */
function Pelicula({ indice, projeto }: Props) {
  return (
    <>
      <Furos lado="left-0" />
      <Furos lado="right-0" />
      <Fora>
        <span className="absolute bottom-6 left-11 origin-bottom-left -rotate-90 whitespace-nowrap opacity-60">
          {sigla(projeto)} ▸ {dois(indice + 1)}A
        </span>
        <span className="absolute top-5 right-9 tabular-nums opacity-70">
          {dois(indice + 1)}A
        </span>
      </Fora>
    </>
  )
}

/** E: créditos de fim de filme, embaixo, com a sigla grande e a stack. */
function Creditos({ indice, projeto, stack }: Props) {
  return (
    <Fora>
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background via-background/70 to-transparent" />
      <span className="absolute inset-x-6 bottom-6 flex flex-col gap-2">
        <span className="tabular-nums opacity-60">
          {dois(indice + 1)} · {timecode(indice)}
        </span>
        <span className="font-sans text-2xl font-medium tracking-tight">
          {sigla(projeto)}
        </span>
        <span className="h-px w-8 bg-vinho-claro" />
        <span className="truncate opacity-60">{stack}</span>
      </span>
    </Fora>
  )
}

const VARIANTES: Record<TipoVisor, (props: Props) => ReactNode> = {
  claquete: Prancheta,
  creditos: Creditos,
  pelicula: Pelicula,
  rec: Gravando,
  visor: Enquadro,
}

/**
 * O visor de cinema por cima da tela de cada cartão (pedido do Rodrigo,
 * 10/12, pelo ar de cinema da "Image Gallery"). Cinco mocks, trocados pelo
 * `?visor=` da página até ele escolher um. As marcas que ficam no do centro
 * usam `difference` (claras sobre tela escura, escuras sobre clara); textos
 * somem no do centro, onde o número e a legenda ocupam o lugar. Decorativo:
 * siglas e números valem nos três idiomas.
 */
export function Claquete(props: Props) {
  const Variante = VARIANTES[useVisor()]
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 font-mono text-xs tracking-widest text-foreground"
    >
      <Variante {...props} />
    </span>
  )
}
