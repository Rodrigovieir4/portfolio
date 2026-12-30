import { type PropsMock, Cabecalho, CartaoMock } from "./partes"

/**
 * Mock 3, "destaque": o caso mais novo abre a página num cartão largo, com
 * os números no painel; os outros seguem na grade de hoje.
 */
export function MockDestaque({ casos, rotulos }: PropsMock) {
  const [primeiro, ...resto] = casos
  return (
    <>
      <Cabecalho rotulos={rotulos} />
      {primeiro ? (
        <CartaoMock
          aberto
          grande
          inteira
          caso={primeiro}
          className="mt-16 aspect-4/5 md:aspect-21/9"
          ler={rotulos.ler}
          tamanhos="100vw"
        />
      ) : null}
      <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {resto.map((caso) => (
          <li key={caso.slug}>
            <CartaoMock caso={caso} className="aspect-4/5" ler={rotulos.ler} />
          </li>
        ))}
      </ul>
    </>
  )
}
