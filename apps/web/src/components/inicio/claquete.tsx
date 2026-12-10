import { Plus } from "lucide-react"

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

const CANTOS = [
  "top-2 left-2",
  "top-2 right-2",
  "bottom-2 left-2",
  "bottom-2 right-2",
]

/**
 * O visor de câmera por cima da tela de cada cartão (pedido do Rodrigo,
 * 10/12, pelo ar de cinema da "Image Gallery"): marcas de enquadramento nos
 * cantos, em `difference` (claras sobre tela escura, escuras sobre clara).
 * Fora do centro, a sigla do projeto em cima e o timecode embaixo, cada um
 * numa faixa escura leve, como letterbox; no centro elas somem, porque o
 * número e a legenda ocupam o lugar e a sigla repetiria o nome do projeto.
 * Decorativo: siglas e números valem nos três idiomas.
 */
export function Claquete({
  indice,
  projeto,
}: {
  indice: number
  projeto: string
}) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 font-mono text-xs tracking-widest text-foreground"
    >
      {CANTOS.map((canto) => (
        <Plus
          key={canto}
          strokeWidth={1.5}
          className={cn(
            "absolute size-2.5 opacity-60 mix-blend-difference",
            canto,
          )}
        />
      ))}
      <span className="absolute inset-0 transition-opacity duration-500 group-data-[ativo=true]:opacity-0">
        <span className="absolute inset-x-0 top-0 h-16 bg-linear-to-b from-background/90 via-background/45 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-background/90 via-background/45 to-transparent" />
        <span className="absolute top-5 right-6 opacity-80">
          {sigla(projeto)}
        </span>
        <span className="absolute right-6 bottom-5 tabular-nums opacity-60">
          {timecode(indice)}
        </span>
      </span>
    </span>
  )
}
