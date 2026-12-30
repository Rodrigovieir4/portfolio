import {
  type PropsMock,
  Cabecalho,
  CartaoMock,
  Filtro,
  useFiltro,
} from "./partes"

/**
 * Mock 1, "revelar": a página de hoje, no mesmo desenho (três colunas de
 * cartões em pé), com o cartão melhorado e tudo numa página, com filtro.
 */
export function MockRevelar({ casos, projetos, rotulos }: PropsMock) {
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
      <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visiveis.map((caso) => (
          <li key={caso.slug}>
            <CartaoMock caso={caso} className="aspect-4/5" ler={rotulos.ler} />
          </li>
        ))}
      </ul>
    </>
  )
}
