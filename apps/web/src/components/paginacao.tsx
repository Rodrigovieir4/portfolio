import { Button } from "@portfolio/ui/components/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

export interface RotulosPaginacao {
  anterior: string
  pagina: string
  paginacao: string
  proxima: string
}

// Sem fundo nem caixa (pedido do Rodrigo, 10/12: bem minimalista): tudo
// apagado, claro no hover; a área de toque continua do tamanho do botão.
const SEM_FUNDO =
  "text-muted-foreground hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"

const dois = (n: number) => String(n).padStart(2, "0")

/**
 * Anterior, os números das páginas e próxima. Some com uma página só. A
 * página atual fica clara, com um traço vinho embaixo, como o filtro.
 */
export function Paginacao({
  ir,
  pagina,
  paginas,
  rotulos,
}: {
  ir: (pagina: number) => void
  pagina: number
  paginas: number
  rotulos: RotulosPaginacao
}) {
  if (paginas < 2) return null
  return (
    <nav
      aria-label={rotulos.paginacao}
      className="mt-8 flex items-center justify-center gap-1"
    >
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={rotulos.anterior}
        disabled={pagina === 0}
        onClick={() => ir(pagina - 1)}
        className={cn(SEM_FUNDO, "disabled:opacity-25")}
      >
        <ChevronLeft strokeWidth={1.5} />
      </Button>
      {Array.from({ length: paginas }, (_, indice) => (
        <Button
          key={indice}
          variant="ghost"
          size="icon-lg"
          aria-label={`${rotulos.pagina} ${indice + 1}`}
          aria-current={indice === pagina ? "page" : undefined}
          onClick={() => ir(indice)}
          className={cn(
            SEM_FUNDO,
            "font-mono text-xs font-normal decoration-vinho-claro underline-offset-8 aria-[current=page]:text-foreground aria-[current=page]:underline",
          )}
        >
          {dois(indice + 1)}
        </Button>
      ))}
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label={rotulos.proxima}
        disabled={pagina === paginas - 1}
        onClick={() => ir(pagina + 1)}
        className={cn(SEM_FUNDO, "disabled:opacity-25")}
      >
        <ChevronRight strokeWidth={1.5} />
      </Button>
    </nav>
  )
}
