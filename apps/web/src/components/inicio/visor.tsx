import type { ReactNode } from "react"

import { useSyncExternalStore } from "react"

/** "CS2 Cortex" vira "cs2-cortex", no jeito do "rodrigo-vieira" do topo. */
export const comando = (nome: string) =>
  nome
    .toLowerCase()
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .replaceAll(/\s+/g, "-")

const dois = (n: number) => String(n).padStart(2, "0")

const VISORES = ["prompt", "vidro", "indice", "rodape", "stack"] as const
type TipoVisor = (typeof VISORES)[number]

const lerVisor = (): TipoVisor => {
  const pedido = new URLSearchParams(location.search).get("visor")
  return VISORES.find((visor) => visor === pedido) ?? "prompt"
}

const assinar = (avisar: () => void) => {
  addEventListener("popstate", avisar)
  return () => removeEventListener("popstate", avisar)
}

// shortcut: o visor sai do `?visor=` só para o Rodrigo comparar os mocks;
// quando ele escolher, fica só a variante eleita e isto some.
const useVisor = () =>
  useSyncExternalStore(assinar, lerVisor, (): TipoVisor => "prompt")

interface Props {
  /** Posição na faixa, do zero. */
  indice: number
  projeto: string
  stack: string
  titulo: string
}

/** Degradê escuro embaixo, para o texto ler sobre tela clara. */
function Sombra({ alto = "h-1/2" }: { alto?: string }) {
  return (
    <span
      className={`absolute inset-x-0 bottom-0 ${alto} bg-linear-to-t from-background/95 via-background/60 to-transparent`}
    />
  )
}

/** A: o prompt do cabeçalho ("❯ rodrigo-vieira"), com o nome do projeto. */
function Prompt({ projeto }: Props) {
  return (
    <>
      <Sombra alto="h-1/4" />
      <span className="absolute inset-x-6 bottom-5 flex items-center text-sm text-foreground/85">
        <span className="text-vinho-claro">❯</span>
        <span className="ml-2 truncate">{comando(projeto)}</span>
        <span className="ml-0.5 inline-block h-4 w-0.5 shrink-0 bg-vinho-claro" />
      </span>
    </>
  )
}

/** B: o painel de vidro dos cartões da página de casos. */
function Vidro({ projeto, titulo }: Props) {
  return (
    <span className="absolute inset-x-3 bottom-3 flex flex-col gap-1.5 rounded-xl bg-void/70 p-4 backdrop-blur-xl">
      <span className="text-xs tracking-widest text-vinho-claro uppercase">
        {projeto}
      </span>
      <span className="line-clamp-2 font-sans text-base leading-snug font-semibold tracking-tight text-balance">
        {titulo}
      </span>
    </span>
  )
}

/** C: o número grande, no peso dos títulos das seções, e o projeto. */
function Indice({ indice, projeto }: Props) {
  return (
    <>
      <Sombra />
      <span className="absolute inset-x-6 bottom-5 flex flex-col gap-1">
        <span className="font-sans text-5xl leading-none font-semibold tracking-tight tabular-nums">
          {dois(indice + 1)}
        </span>
        <span className="text-xs tracking-widest text-vinho-claro uppercase">
          {projeto}
        </span>
      </span>
    </>
  )
}

/** D: uma barra de rodapé, como a de status de um editor. */
function Rodape({ indice, projeto }: Props) {
  return (
    <span className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-foreground/15 bg-background/85 px-5 py-3 text-xs tracking-widest">
      <span className="truncate text-vinho-claro uppercase">{projeto}</span>
      <span className="text-muted-foreground tabular-nums">
        {dois(indice + 1)}
      </span>
    </span>
  )
}

/** E: o projeto e a stack em etiquetas, como na seção de stack. */
function Stack({ projeto, stack }: Props) {
  return (
    <>
      <Sombra />
      <span className="absolute inset-x-5 bottom-5 flex flex-col gap-3">
        <span className="font-sans text-lg leading-none font-semibold tracking-tight">
          {projeto}
        </span>
        <span className="flex flex-wrap gap-1.5">
          {stack.split(" · ").map((item) => (
            <span
              key={item}
              className="rounded-full border border-foreground/20 bg-background/50 px-2 py-0.5 text-xs text-foreground/80"
            >
              {item}
            </span>
          ))}
        </span>
      </span>
    </>
  )
}

const VARIANTES: Record<TipoVisor, (props: Props) => ReactNode> = {
  indice: Indice,
  prompt: Prompt,
  rodape: Rodape,
  stack: Stack,
  vidro: Vidro,
}

/**
 * O texto dos cartões de fora do centro (pedido do Rodrigo, 10/12): no do
 * centro, o número e a legenda mandam, e isto some. Cinco mocks no estilo
 * do próprio site (prompt, vidro dos casos, número grande, rodapé, stack),
 * trocados pelo `?visor=` da página até ele escolher um. Os textos são
 * nomes de projeto, títulos e stack, que já vêm em cada idioma.
 */
export function Visor(props: Props) {
  const Variante = VARIANTES[useVisor()]
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 font-mono text-foreground transition-opacity duration-500 group-data-[ativo=true]:opacity-0"
    >
      <Variante {...props} />
    </span>
  )
}
