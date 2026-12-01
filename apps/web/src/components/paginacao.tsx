import { Button } from "@portfolio/ui/components/button"
import { ArrowLeft, ArrowRight } from "lucide-react"

export interface RotulosPaginacao {
  anterior: string
  pagina: string
  paginacao: string
  proxima: string
}

/** Anterior, os números das páginas e próxima. Some com uma página só. */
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
      className="mt-8 flex items-center justify-center gap-2"
    >
      <Button
        variant="secondary"
        size="icon-lg"
        aria-label={rotulos.anterior}
        disabled={pagina === 0}
        onClick={() => ir(pagina - 1)}
      >
        <ArrowLeft />
      </Button>
      {Array.from({ length: paginas }, (_, indice) => (
        <Button
          key={indice}
          variant={indice === pagina ? "default" : "ghost"}
          size="icon-lg"
          aria-label={`${rotulos.pagina} ${indice + 1}`}
          aria-current={indice === pagina ? "page" : undefined}
          onClick={() => ir(indice)}
          className="font-mono"
        >
          {indice + 1}
        </Button>
      ))}
      <Button
        variant="secondary"
        size="icon-lg"
        aria-label={rotulos.proxima}
        disabled={pagina === paginas - 1}
        onClick={() => ir(pagina + 1)}
      >
        <ArrowRight />
      </Button>
    </nav>
  )
}
