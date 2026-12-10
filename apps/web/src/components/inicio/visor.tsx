/**
 * O texto dos cartões de fora do centro (pedido do Rodrigo, 10/12; dos
 * cinco mocks ele escolheu o da stack): o nome do projeto e a stack, em
 * texto solto, sem caixa nem borda, sobre um degradê escuro que deixa ler
 * em tela clara. No do centro, o número e a legenda mandam, e isto some.
 * Nomes de projeto e de tecnologia valem nos três idiomas.
 */
export function Visor({ projeto, stack }: { projeto: string; stack: string }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-data-[ativo=true]:opacity-0"
    >
      <span className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background/95 via-background/60 to-transparent" />
      <span className="absolute inset-x-5 bottom-5 flex flex-col gap-2.5">
        <span className="text-lg leading-none font-semibold tracking-tight text-foreground">
          {projeto}
        </span>
        <span className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
          {stack.split(" · ").map((item) => (
            <span key={item}>{item}</span>
          ))}
        </span>
      </span>
    </span>
  )
}
