"use client"

import { useSyncExternalStore } from "react"

/**
 * Opções de fundo para o painel do sobre, para o Rodrigo escolher (09/12: a
 * grade de pontos não combinava com o resto da página). Troca pelo endereço:
 * `?fundo=pontos` (a atual), `continuo`, `feixe`, `horizonte`, `vinho`,
 * `grao`, `grade` ou `codigo`. Os fundos são utilitários `fundo-sobre-*` no
 * globals.css. Escolhida uma, as outras saem deste arquivo e do CSS.
 */
const CLASSES = {
  codigo: "fundo-sobre-codigo",
  continuo: "fundo-sobre-continuo",
  feixe: "fundo-sobre-feixe",
  grade: "fundo-sobre-grade",
  grao: "fundo-sobre-grao",
  horizonte: "fundo-sobre-horizonte",
  pontos: "fundo-pontos",
  vinho: "fundo-sobre-vinho",
} as const
type Opcao = keyof typeof CLASSES

const LINHAS_CODIGO = [
  "❯ cat sobre.md",
  "# Rodrigo Vieira",
  "## stack",
  "typescript · nestjs · next.js",
  "postgres · aws · flutter",
  "## em produção",
  "✓ pix confirma uma vez só",
  "✓ acesso decidido no banco",
  "✓ telas rápidas no celular",
  "## formação",
  "ads · são judas · 2025",
  "mba · usp · 2027",
]

const semAviso = () => () => {}
function opcaoDoEndereco(): Opcao {
  const pedida = new URLSearchParams(location.search).get("fundo") ?? ""
  return pedida in CLASSES ? (pedida as Opcao) : "pontos"
}

/** O fundo do painel do sobre, na opção pedida pelo endereço. */
export function FundoSobre() {
  const opcao = useSyncExternalStore(
    semAviso,
    opcaoDoEndereco,
    () => "pontos" as const,
  )
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${CLASSES[opcao]}`}
    >
      {opcao === "codigo" ? (
        <pre className="absolute top-1/2 right-6 -translate-y-1/2 codigo-fundo font-mono select-none">
          {LINHAS_CODIGO.join("\n")}
        </pre>
      ) : null}
    </div>
  )
}
