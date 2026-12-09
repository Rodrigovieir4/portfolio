"use client"

import { useSyncExternalStore } from "react"

/**
 * Opções de fundo para a seção de casos, para o Rodrigo escolher (09/12: as
 * luzes vinho à deriva nas bordas não ficaram legais). Troca pelo endereço:
 * `?fundo=luzes` (a atual), `palco`, `feixe`, `chao`, `grao` ou `colunas`.
 * Os fundos são utilitários `fundo-casos-*` no globals.css (o `grao` é o
 * mesmo do sobre). Escolhida uma, as outras saem deste arquivo e do CSS.
 */
const CLASSES = {
  chao: "fundo-casos-chao",
  colunas: "fundo-casos-colunas",
  feixe: "fundo-casos-feixe",
  grao: "fundo-sobre",
  luzes: "",
  palco: "fundo-casos-palco",
} as const
type Opcao = keyof typeof CLASSES

const semAviso = () => () => {}
function opcaoDoEndereco(): Opcao {
  const pedida = new URLSearchParams(location.search).get("fundo") ?? ""
  return pedida in CLASSES ? (pedida as Opcao) : "luzes"
}

/** Luzes vinho nas bordas, à deriva devagar (a opção atual). */
function Luzes() {
  return (
    <>
      <span className="absolute top-1/2 -left-40 size-72 -translate-y-1/2 animate-deriva rounded-full bg-vinho/25 blur-3xl motion-reduce:animate-none lg:size-120" />
      <span className="absolute top-1/3 -right-40 size-72 animate-deriva rounded-full bg-vinho/20 blur-3xl [animation-delay:-6s] motion-reduce:animate-none lg:size-120" />
    </>
  )
}

/** O fundo da seção de casos, na opção pedida pelo endereço. */
export function FundoCasos() {
  const opcao = useSyncExternalStore(
    semAviso,
    opcaoDoEndereco,
    () => "luzes" as const,
  )
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden fundo-casos ${CLASSES[opcao]}`}
    >
      {opcao === "luzes" ? <Luzes /> : null}
    </div>
  )
}
