"use client"

import { useEffect, useId, useState } from "react"

import { FaixaStack } from "./faixa-stack"

export interface MarcaBusca {
  /** viewBox do ícone: 24 no Simple Icons, 128 no Devicon. */
  caixa: number
  /** Liga a cor da marca (`[data-marca]` no globals.css). */
  chave: string
  nome: string
  path: string
}

interface Rotulos {
  campo: string
  faixa: string
  nada: string
  resultados: string
}

/** Outros nomes que alguém pode digitar para achar a tecnologia. */
const APELIDOS: Record<string, string[]> = {
  "github-actions": ["ci", "gha", "github"],
  javascript: ["js"],
  next: ["nextjs"],
  node: ["nodejs"],
  postgresql: ["postgres", "sql"],
  "react-native": ["rn", "mobile"],
  tailwind: ["css"],
  typescript: ["ts"],
}

/** Minúsculas, sem acento, sem ponto nem espaço: "Node.js" vira "nodejs". */
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
}

function bate(marca: MarcaBusca, busca: string) {
  return [marca.nome, ...(APELIDOS[marca.chave] ?? [])].some((nome) =>
    normalizar(nome).includes(busca),
  )
}

function resumo(
  total: number,
  { rotulos, termo }: { rotulos: Rotulos; termo: string },
) {
  return total > 0
    ? `${total} ${rotulos.resultados}`
    : `${rotulos.nada} "${termo}"`
}

/**
 * As chaves só depois que a pessoa para de digitar (250 ms): digitando
 * "python" de uma vez, a faixa gira uma vez só. As cores acendem na hora.
 */
function useParouDeDigitar(chaves: string) {
  const [parado, setParado] = useState("")
  useEffect(() => {
    const espera = window.setTimeout(() => setParado(chaves), 250)
    return () => window.clearTimeout(espera)
  }, [chaves])
  return chaves ? parado : ""
}

/** O campo: `❯ grep` e o texto só com sublinhado; Esc limpa. */
function Campo({
  id,
  mudar,
  rotulo,
  termo,
}: {
  id: string
  mudar: (termo: string) => void
  rotulo: string
  termo: string
}) {
  return (
    <label
      htmlFor={id}
      className="mx-auto mt-8 flex w-fit max-w-full items-center gap-2 border-b border-border px-1 pb-1 font-mono text-sm transition-colors focus-within:border-vinho-claro"
    >
      <span aria-hidden className="text-vinho-claro">
        ❯ grep
      </span>
      <input
        id={id}
        type="text"
        enterKeyHint="search"
        value={termo}
        onChange={(evento) => mudar(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === "Escape") mudar("")
        }}
        placeholder={rotulo}
        aria-label={rotulo}
        autoComplete="off"
        spellCheck={false}
        // Largura do texto (fonte mono): o conjunto fica centrado, sem sobra.
        size={Math.max(termo.length, rotulo.length)}
        className="min-w-0 bg-transparent text-foreground outline-none placeholder:text-muted-foreground/35"
      />
    </label>
  )
}

/**
 * Busca da stack (pedido do Rodrigo, 27/11: "muito clean, muito
 * minimalista"): uma linha de terminal, `❯ grep` e um campo só com
 * sublinhado. As achadas acendem na cor da marca nas próprias faixas, que
 * giram até parar nelas; vazio (ou Esc), as cores somem e as faixas voltam.
 */
export function BuscaStack({
  linhas,
  rotulos,
}: {
  /** Cada linha vira uma faixa; a segunda gira ao contrário. */
  linhas: MarcaBusca[][]
  rotulos: Rotulos
}) {
  const [termo, setTermo] = useState("")
  const id = useId()
  const busca = normalizar(termo)
  const achadas = busca
    ? linhas.flat().filter((marca) => bate(marca, busca))
    : []
  const chaves = busca ? achadas.map((marca) => marca.chave).join() || "-" : ""
  const giro = useParouDeDigitar(chaves)
  const acesas = new Set(achadas.map((marca) => marca.chave))

  return (
    <>
      <Campo id={id} rotulo={rotulos.campo} termo={termo} mudar={setTermo} />
      {/* A contagem, visível e lida pelo leitor de tela, sem a lista. */}
      <p
        aria-live="polite"
        className="mt-3 h-4 text-center font-mono text-xs text-muted-foreground"
      >
        {busca ? resumo(achadas.length, { rotulos, termo }) : ""}
      </p>
      <div className="mt-6 flex flex-col gap-4">
        {linhas.map((itens, indice) => (
          <FaixaStack
            key={itens[0]?.chave}
            achadas={acesas}
            giro={chaves ? giro : ""}
            itens={itens}
            reversa={indice === 1}
            rotulo={rotulos.faixa}
          />
        ))}
      </div>
    </>
  )
}
