"use client"

import { type ReactNode, Fragment, useSyncExternalStore } from "react"

export interface CartaoSorteavel {
  /** Projetos com arte entram antes dos que ainda não têm. */
  arte: boolean
  cartao: ReactNode
  slug: string
}

const nadaMuda = () => () => {}

// Um sorteio por carregamento da página: o F5 traz outra vitrine, e navegar
// dentro do site mantém a mesma.
let sorteio: number[] | undefined

function sortear(total: number) {
  if (sorteio?.length !== total) {
    // Fisher-Yates: troca cada posição com uma sorteada antes dela.
    const ordem = Array.from({ length: total }, (_, i) => i)
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      const atual = ordem[i] ?? i
      ordem[i] = ordem[j] ?? j
      ordem[j] = atual
    }
    sorteio = ordem
  }
  return sorteio
}

/**
 * O bento do início: o destaque fica fixo e as outras vagas são sorteadas
 * entre os demais projetos, sempre com os que têm arte primeiro. O servidor
 * entrega a ordem do conteúdo; o sorteio acontece no navegador, sem quebrar a
 * hidratação.
 */
export function VitrineSorteada({
  destaque,
  outros,
  vagas,
}: {
  destaque: ReactNode
  outros: CartaoSorteavel[]
  vagas: number
}) {
  const ordem = useSyncExternalStore(
    nadaMuda,
    () => sortear(outros.length),
    () => undefined,
  )
  const lista = ordem ? ordem.flatMap((i) => outros[i] ?? []) : outros
  const escolhidos = [
    ...lista.filter((o) => o.arte),
    ...lista.filter((o) => !o.arte),
  ].slice(0, vagas)

  return (
    <ul className="mt-6 grid auto-rows-fr gap-3 md:grid-cols-3">
      {destaque}
      {escolhidos.map((o) => (
        <Fragment key={o.slug}>{o.cartao}</Fragment>
      ))}
    </ul>
  )
}
