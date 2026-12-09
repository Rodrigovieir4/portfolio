import gsap from "gsap"

/** Caracteres que passam pelo rótulo antes da letra certa aparecer. */
const SIMBOLOS = [
  ...Array.from({ length: 26 }, (_, i) => String.fromCodePoint(65 + i)),
  ..."0123456789/#_",
].join("")

/**
 * Decodifica um texto: as letras chegam da esquerda para a direita e, até
 * chegar, cada uma troca de símbolo a cada quadro, como num terminal.
 */
export function decodificar({
  atraso,
  escrever,
  final,
}: {
  atraso: number
  escrever: (texto: string) => void
  final: string
}) {
  const estado = { feito: 0 }
  const sortear = (letra: string) =>
    letra === " "
      ? " "
      : (SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)] ?? letra)
  return gsap.to(estado, {
    delay: atraso,
    duration: 0.9,
    ease: "none",
    feito: 1,
    onComplete: () => escrever(final),
    onStart: () => escrever([...final].map(sortear).join("")),
    onUpdate: () => {
      const n = Math.floor(estado.feito * final.length)
      escrever(final.slice(0, n) + [...final.slice(n)].map(sortear).join(""))
    },
  })
}
