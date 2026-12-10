import {
  type Locale,
  cases,
  projectBySlug,
  t as traduzir,
} from "@portfolio/content"
import { getLocale, getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"

import { Comando } from "./comando"
import { type CasoGaleria, GaleriaCasos } from "./galeria-casos"

/**
 * Todos os casos com uma tela do próprio projeto. Casos do mesmo projeto
 * pegam telas diferentes da galeria, para a faixa não repetir a foto; sem
 * galeria, fica a arte do projeto.
 */
function casosComFoto(locale: Locale): CasoGaleria[] {
  const usados = new Map<string, number>()
  return cases.flatMap((caso) => {
    const projeto = projectBySlug(caso.project)
    const vez = usados.get(caso.project) ?? 0
    usados.set(caso.project, vez + 1)
    const galeria = projeto?.gallery ?? []
    const foto = galeria[vez % Math.max(galeria.length, 1)] ?? projeto?.cover
    if (!projeto || !foto) return []
    return [
      {
        foto,
        projeto: projeto.name,
        resumo: traduzir(caso.summary, locale),
        slug: caso.slug,
        stack: caso.stack.slice(0, 3).join(" · "),
        titulo: traduzir(caso.title, locale),
      },
    ]
  })
}

/**
 * Casos na galeria curva (galeria-casos.tsx), todos eles (pedido do Rodrigo,
 * 09/12), numa tela só. No computador, a rolagem dá uma travadinha na seção
 * (movimento.tsx).
 */
export async function Casos() {
  const t = await getTranslations("inicio.casos")
  const c = await getTranslations("inicio.comandos")
  const locale = (await getLocale()) as Locale

  return (
    <section id="casos">
      {/* O GSAP prende este div, não a seção: se prendesse um filho direto do
          <main>, o React não acharia o nó ao trocar de página. */}
      {/* Uma tela inteira (pedido do Rodrigo, 10/12): o topo deixa o
          cabeçalho fixo do site (h-16) e o resto se centra. */}
      <div
        data-mov="arco"
        className="relative flex min-h-svh flex-col justify-center pt-20 pb-6"
      >
        {/* O grão do sobre continua e se apaga até o fundo dos números;
            em volta e por cima dos cartões, a luz que gira devagar, como a
            borda do original; a moldura acende quando o carrossel gira
            (borda-luz.ts). */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 fundo-casos"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 borda-luz"
        />
        <GaleriaCasos
          cabecalho={
            <div>
              <Comando texto={c("casos")} className="mb-4" />
              <h2
                data-mov="subir"
                className="text-5xl font-semibold tracking-tight md:text-6xl"
              >
                {t("titulo")}
              </h2>
            </div>
          }
          casos={casosComFoto(locale)}
          rotulos={{
            carrossel: t("carrossel"),
            grade: t("grade"),
            ler: t("ler"),
            vista: t("vista"),
          }}
          todos={
            <Link
              href="/casos"
              className="shrink-0 font-mono text-sm underline underline-offset-4"
            >
              {t("verTodos")} →
            </Link>
          }
        />
      </div>
    </section>
  )
}
