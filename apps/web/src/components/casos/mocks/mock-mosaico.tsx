import {
  type PropsMock,
  Cabecalho,
  CartaoMock,
  Filtro,
  useFiltro,
} from "./partes"

/**
 * Tamanho de cada cartão num ciclo de 7 (um grande, dois largos e quatro
 * pequenos), que fecha 3 linhas de 4 colunas no computador.
 */
function forma(i: number) {
  if (i % 7 === 0)
    return { className: "md:col-span-2 md:row-span-2", grande: true }
  if (i % 7 === 3 || i % 7 === 6)
    return { className: "md:col-span-2", grande: false }
  return { className: "", grande: false }
}

/**
 * Mock 5, "mosaico": os mesmos cartões em tamanhos diferentes. Os grandes
 * mostram o resumo e os números; os outros abrem no hover, como hoje.
 */
export function MockMosaico({ casos, projetos, rotulos }: PropsMock) {
  const { filtro, setFiltro, visiveis } = useFiltro(casos)
  return (
    <>
      <Cabecalho rotulos={rotulos} />
      <Filtro
        filtro={filtro}
        projetos={projetos}
        rotulos={rotulos}
        setFiltro={setFiltro}
        total={casos.length}
      />
      <ul className="mt-8 grid auto-rows-80 gap-5 md:grid-flow-row-dense md:grid-cols-2 lg:grid-cols-4">
        {visiveis.map((caso, i) => {
          const { className, grande } = forma(i)
          return (
            <li key={caso.slug} className={className}>
              <CartaoMock
                aberto={grande}
                grande={grande}
                inteira={className !== ""}
                caso={caso}
                className="size-full"
                ler={rotulos.ler}
                tamanhos={grande ? "(min-width: 768px) 50vw, 100vw" : undefined}
              />
            </li>
          )
        })}
      </ul>
    </>
  )
}
