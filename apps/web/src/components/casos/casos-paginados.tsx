"use client"

import { useLenis } from "@portfolio/ui"
import { type ReactNode, useRef, useState } from "react"

import { type RotulosPaginacao, Paginacao } from "@/components/paginacao"

/** Duas linhas de três no computador, como a grade dos certificados. */
const POR_PAGINA = 6
/** Altura do cabeçalho fixo, para o topo da grade não ficar embaixo dele. */
const CABECALHO = 64

/**
 * A grade dos casos em páginas. Os cartões chegam prontos do servidor; aqui
 * só se escolhe quais aparecem. Ao trocar de página, a tela salta para o topo
 * da grade, para quem clicou embaixo começar a nova página do início.
 */
export function CasosPaginados({
  cartoes,
  rotulos,
}: {
  cartoes: { chave: string; cartao: ReactNode }[]
  rotulos: RotulosPaginacao
}) {
  const [pagina, setPagina] = useState(0)
  const lista = useRef<HTMLUListElement>(null)
  const lenis = useLenis()
  const paginas = Math.ceil(cartoes.length / POR_PAGINA)
  const visiveis = cartoes.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA)

  function ir(nova: number) {
    setPagina(nova)
    const alvo = lista.current
    if (!alvo) return
    const instancia = lenis()
    if (instancia) {
      instancia.scrollTo(alvo, { immediate: true, offset: -CABECALHO - 32 })
    } else alvo.scrollIntoView({ behavior: "instant" })
  }

  return (
    <>
      <ul
        ref={lista}
        className="mt-16 grid scroll-mt-24 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {visiveis.map(({ chave, cartao }) => (
          <li key={chave}>{cartao}</li>
        ))}
      </ul>
      <Paginacao ir={ir} pagina={pagina} paginas={paginas} rotulos={rotulos} />
    </>
  )
}
