"use client"

import {
  ToggleGroup,
  ToggleGroupItem,
} from "@portfolio/ui/components/toggle-group"
import gsap from "gsap"
import { Flip } from "gsap/Flip"
import {
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { type RotulosPaginacao, Paginacao } from "@/components/paginacao"

import {
  type Certificado,
  type RotulosCartao,
  Cartao,
} from "./certificado-cartao"

interface Rotulos extends RotulosCartao, RotulosPaginacao {
  categorias: Record<string, string>
  titulo: string
  todos: string
}

/** Valor do filtro que mostra todas as categorias. */
const TODOS = "todos"

// Filtro em texto, sem pílula (pedido do Rodrigo, 10/12: bem minimalista):
// apagado; o escolhido fica claro, com um traço vinho embaixo. A altura
// invisível fica, para o dedo acertar no celular.
const FILTRO =
  "h-11 rounded-none bg-transparent px-0 font-normal text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-transparent data-[state=on]:bg-transparent data-[state=on]:text-foreground lg:h-9"

/** Um filtro: o nome e, apagada ao lado, quantos certificados ele tem. */
function ItemFiltro({
  nome,
  total,
  valor,
}: {
  nome: string
  total: number
  valor: string
}) {
  return (
    <ToggleGroupItem value={valor} className={FILTRO}>
      <span className="decoration-vinho-claro underline-offset-8 group-data-[state=on]/toggle:underline">
        {nome}
      </span>{" "}
      <span className="font-mono text-xs opacity-50">{total}</span>
    </ToggleGroupItem>
  )
}

gsap.registerPlugin(Flip)

/**
 * Troca de filtro com movimento: os cartões que ficam deslizam até o lugar
 * novo e os que chegam sobem saindo do transparente (GSAP Flip). Guarda o
 * retrato da grade antes da troca e anima depois que o React redesenha.
 * Sem movimento pedido no sistema, a grade só troca.
 */
function useTrocaAnimada(lista: RefObject<HTMLUListElement | null>) {
  const antes = useRef<Flip.FlipState | null>(null)

  useLayoutEffect(() => {
    const estado = antes.current
    antes.current = null
    if (!estado || !lista.current) return
    Flip.from(estado, {
      absolute: true,
      duration: 0.6,
      ease: "power3.inOut",
      onEnter: (chegando) =>
        gsap.fromTo(
          chegando,
          { opacity: 0, scale: 0.94, y: 24 },
          {
            delay: 0.2,
            duration: 0.5,
            opacity: 1,
            scale: 1,
            stagger: 0.04,
            y: 0,
          },
        ),
      targets: lista.current.children,
    })
  })

  return () => {
    const movimento = matchMedia("(prefers-reduced-motion: no-preference)")
    if (lista.current && movimento.matches) {
      antes.current = Flip.getState(lista.current.children)
    }
  }
}

/**
 * Duas linhas por página (pedido do Rodrigo, 27/11): 8 cartões com 4 colunas
 * (lg) e 4 com 2. No servidor vale 8; o celular ajusta ao hidratar.
 */
const LARGO = "(min-width: 64rem)"
function usePorPagina() {
  return useSyncExternalStore(
    (avisar) => {
      const consulta = matchMedia(LARGO)
      consulta.addEventListener("change", avisar)
      return () => consulta.removeEventListener("change", avisar)
    },
    () => (matchMedia(LARGO).matches ? 8 : 4),
    () => 8,
  )
}

/** A página atual e o pedaço da lista que cabe nela. */
function usePaginas(filtrados: Certificado[]) {
  const [pagina, setPagina] = useState(0)
  const porPagina = usePorPagina()
  const paginas = Math.ceil(filtrados.length / porPagina)
  // Ao passar do computador para o celular, a página pode deixar de existir.
  const atual = Math.min(pagina, Math.max(paginas - 1, 0))
  const visiveis = filtrados.slice(atual * porPagina, (atual + 1) * porPagina)
  return { atual, paginas, setPagina, visiveis }
}

export function CertificadosGrade({
  itens,
  rotulos,
}: {
  itens: Certificado[]
  rotulos: Rotulos
}) {
  const [filtro, setFiltro] = useState(TODOS)
  const lista = useRef<HTMLUListElement>(null)
  const guardarGrade = useTrocaAnimada(lista)
  const filtrados =
    filtro === TODOS ? itens : itens.filter((i) => i.categoria === filtro)
  const { atual, paginas, setPagina, visiveis } = usePaginas(filtrados)

  return (
    <>
      <ToggleGroup
        type="single"
        value={filtro}
        onValueChange={(valor) => {
          // Clicar de novo na escolhida não desmarca: sempre há um filtro.
          if (!valor) return
          guardarGrade()
          setFiltro(valor)
          setPagina(0)
        }}
        spacing={6}
        aria-label={rotulos.titulo}
        className="mt-8 w-full flex-wrap"
      >
        <ItemFiltro nome={rotulos.todos} total={itens.length} valor={TODOS} />
        {Object.keys(rotulos.categorias).map((categoria) => (
          <ItemFiltro
            key={categoria}
            nome={rotulos.categorias[categoria] ?? categoria}
            total={itens.filter((i) => i.categoria === categoria).length}
            valor={categoria}
          />
        ))}
      </ToggleGroup>
      <ul
        ref={lista}
        data-mov="subir"
        className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {visiveis.map((item) => (
          <Cartao key={item.id} item={item} rotulos={rotulos} />
        ))}
      </ul>
      <Paginacao
        ir={(nova) => {
          guardarGrade()
          setPagina(nova)
        }}
        pagina={atual}
        paginas={paginas}
        rotulos={rotulos}
      />
    </>
  )
}
