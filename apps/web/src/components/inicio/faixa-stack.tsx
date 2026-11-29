"use client"

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { type ControleLoop, LogoLoop } from "@/components/reactbits/logo-loop"
import { cn } from "@/lib/utils"

import type { MarcaBusca } from "./busca-stack"

/** Quanto o giro da busca acelera antes de juntar as achadas (s). */
const ACELERA = 0.45
/** Quanto ele leva freando até parar no grupo (s). */
const FREIA = 1.1

const ESTREITA = "(width < 48rem)"
const assinar = (aviso: () => void) => {
  const consulta = matchMedia(ESTREITA)
  consulta.addEventListener("change", aviso)
  return () => consulta.removeEventListener("change", aviso)
}

/** Ícone e nome; acende na cor da marca no hover ou quando a busca acha. */
function Item({
  achada,
  junta,
  marca,
}: {
  achada: boolean
  junta: boolean
  marca: MarcaBusca
}) {
  return (
    <span
      data-marca={marca.chave}
      data-achada={achada}
      className={cn(
        "flex items-center gap-3 text-2xl font-medium whitespace-nowrap text-muted-foreground transition-colors duration-300 hover:cor-marca md:text-3xl",
        // No celular, durante a busca, menores para caber mais achadas.
        junta && "max-md:text-xl",
      )}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${marca.caixa} ${marca.caixa}`}
        className="size-6 shrink-0 fill-current md:size-8"
      >
        <path d={marca.path} />
      </svg>
      {marca.nome}
    </span>
  )
}

/** As achadas primeiro, as outras depois, cada grupo na ordem original. */
function agrupar(itens: MarcaBusca[], achadas: Set<string>) {
  const acesa = (marca: MarcaBusca) => achadas.has(marca.chave)
  return [...itens.filter(acesa), ...itens.filter((m) => !acesa(m))]
}

/**
 * O giro da busca (pedido do Rodrigo, 27/11): a faixa acelera; no auge, as
 * achadas se juntam (a troca some na velocidade); depois freia e para com o
 * grupo no centro, embaixo da busca, e fica parada enquanto houver busca.
 * Sem busca, segue girando de onde parou, na ordem em que está.
 */
function useGiro({
  achadas,
  giro,
  itens,
}: {
  achadas: Set<string>
  giro: string
  itens: MarcaBusca[]
}) {
  const controle = useRef<ControleLoop | null>(null)
  const [ordem, setOrdem] = useState(itens)
  const pendente = useRef(false)

  useEffect(() => {
    const faixa = controle.current
    if (!faixa) return
    if (!giro) {
      faixa.segurar(false)
      return
    }
    faixa.segurar(true)
    // Sem movimento pedido no sistema, só junta as achadas, sem girar.
    const parada = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!parada) faixa.girar(faixa.periodo() / 2, ACELERA, "in")
    const auge = window.setTimeout(
      () => {
        pendente.current = !parada
        setOrdem(agrupar(itens, achadas))
      },
      parada ? 0 : ACELERA * 1000,
    )
    return () => window.clearTimeout(auge)
    // Só quando a busca assenta: as achadas mudam junto com ela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [giro])

  // Depois de juntar (e de a faixa medir de novo), freia até o grupo.
  useLayoutEffect(() => {
    const faixa = controle.current
    if (!pendente.current || !faixa) return
    pendente.current = false
    const marcado = (el: HTMLElement) =>
      el.querySelector('[data-achada="true"]') !== null
    const andar = faixa.ateOGrupo(marcado, faixa.periodo() / 2)
    faixa.girar(andar, FREIA, "out")
  }, [ordem])

  return { controle, ordem }
}

/**
 * Uma faixa da stack, no LogoLoop do React Bits (pedido do Rodrigo, 29/11):
 * gira devagar, desacelera e para no hover, dá para arrastar e acelera um
 * pouco com a rolagem da página. A busca comanda o giro (useGiro).
 */
export function FaixaStack({
  achadas,
  giro,
  itens,
  reversa,
  rotulo,
}: {
  achadas: Set<string>
  /** As achadas depois que a pessoa parou de digitar ("" sem busca). */
  giro: string
  itens: MarcaBusca[]
  reversa: boolean
  rotulo: string
}) {
  const { controle, ordem } = useGiro({ achadas, giro, itens })
  const estreita = useSyncExternalStore(
    assinar,
    () => matchMedia(ESTREITA).matches,
    () => false,
  )
  const junta = achadas.size > 0
  const logos = useMemo(
    () =>
      ordem.map((marca) => ({
        ariaLabel: marca.nome,
        node: (
          <Item achada={achadas.has(marca.chave)} junta={junta} marca={marca} />
        ),
        title: marca.nome,
      })),
    [achadas, junta, ordem],
  )

  return (
    // data-mov: a inclinação com a rolagem (secoes.ts).
    <div data-mov="faixa">
      <LogoLoop
        logos={logos}
        controle={controle}
        speed={28}
        direction={reversa ? "right" : "left"}
        logoHeight={32}
        gap={junta && estreita ? 20 : 56}
        pauseOnHover
        scrollBoost={0.15}
        fadeOutWidth={0.15}
        intro={false}
        ariaLabel={rotulo}
        className="py-4"
      />
    </div>
  )
}
