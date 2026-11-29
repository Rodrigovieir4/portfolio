import { cn } from "@/lib/utils"

/** Cada letra num span, para acender sozinha no hover. */
function Letras({ classe, texto }: { classe: string; texto: string }) {
  return (
    <span className="block">
      <span className={cn("inline-block", classe)}>
        {[...texto].map((letra, i) => (
          <span key={i}>{letra}</span>
        ))}
      </span>
    </span>
  )
}

/**
 * "Vamos conversar." do contato, escolhido pelo Rodrigo em 28/11 (o rastro):
 * parado e limpo, com luz só no hover, letra a letra. No "Vamos", a letra sob
 * o mouse acende em branco; no "conversar." vazado, que tem uma luz vinho
 * fixa por dentro, ela se enche dessa luz. As duas apagam devagar. Nada se
 * mexe sozinho nem pisca (a luz que varria e seguia o mouse saiu).
 */
export function TituloLuz({
  className,
  titulo,
}: {
  className?: string
  titulo: string
}) {
  const [primeira = "", ...resto] = titulo.split(" ")
  const segunda = resto.join(" ")

  return (
    <h2 data-mov="subir" aria-label={titulo} className={className}>
      <Letras texto={primeira} classe="rastro-claro" />
      {segunda ? (
        // Contorno atrás e miolo na frente: escondem as emendas da fonte.
        <span className="relative block">
          <span aria-hidden className="absolute inset-0">
            <Letras texto={segunda} classe="rastro-contorno" />
          </span>
          <span className="relative block">
            <Letras texto={segunda} classe="rastro-vinho" />
          </span>
        </span>
      ) : null}
    </h2>
  )
}
