import {
  type Case,
  type Locale,
  projectBySlug,
  projects,
  t as traduzir,
} from "@portfolio/content"
import { getTranslations } from "next-intl/server"

import { CartaoRevelar } from "./cartao-revelar"

// shortcut: casos sem foto própria nem do projeto (os da DB Store) pegam a
// foto de outro projeto; trocar quando cada caso tiver foto ou vídeo, antes
// de publicar.
const PROVISORIAS = projects.flatMap((projeto) => projeto.gallery)

/** A foto parada do cartão: a primeira do projeto do caso. */
function fotoDoCaso(caso: Case) {
  const galeria = projectBySlug(caso.project)?.gallery ?? []
  if (galeria[0]) return galeria[0]
  const vez = caso.slug.length % Math.max(PROVISORIAS.length, 1)
  return PROVISORIAS[vez]
}

/** O cartão de um caso, na página de casos e na de cada projeto. */
export async function CartaoCaso({
  caso,
  locale,
}: {
  caso: Case
  locale: Locale
}) {
  const ler = (await getTranslations("casosPagina"))("ler")
  return (
    <CartaoRevelar
      foto={fotoDoCaso(caso)}
      ler={ler}
      resumo={traduzir(caso.summary, locale)}
      slug={caso.slug}
      titulo={traduzir(caso.title, locale)}
      video={caso.video}
    />
  )
}
