import {
  type PropsMock,
  Cabecalho,
  CartaoMock,
  Filtro,
  useFiltro,
} from "./partes"

/**
 * Mock 2, "paisagem": o mesmo cartão deitado, em duas colunas. As telas são
 * de computador (deitadas), então cabem quase inteiras, e o resumo fica
 * sempre à mostra, sem depender do hover (que o celular não tem).
 */
export function MockPaisagem({ casos, projetos, rotulos }: PropsMock) {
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
      <ul className="mt-8 grid gap-5 md:grid-cols-2">
        {visiveis.map((caso) => (
          <li key={caso.slug}>
            <CartaoMock
              aberto
              inteira
              caso={caso}
              className="aspect-4/5 md:aspect-16/10"
              ler={rotulos.ler}
              tamanhos="(min-width: 768px) 50vw, 100vw"
            />
          </li>
        ))}
      </ul>
    </>
  )
}
