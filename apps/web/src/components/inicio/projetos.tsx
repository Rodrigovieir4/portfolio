import { type Project, projects } from "@portfolio/content"
import { Card } from "@portfolio/ui/components/card"
import { getTranslations } from "next-intl/server"

import { BannerProjeto } from "@/components/projetos/banner-projeto"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Comando } from "./comando"
import { VitrineSorteada } from "./vitrine-sorteada"

/*
 * A ordem dos melhores primeiro, usada pela página de projetos. No início, o
 * CS2 Cortex fica sempre em destaque (pedido do Rodrigo, 27/11: o mais bem
 * produzido) e as cinco vagas menores são sorteadas entre os outros a cada
 * carregamento (pedido dele, 02/12).
 */
export const ORDEM = [
  "cs2-cortex",
  "esplendido",
  "db-store",
  "daisy",
  "db-connect",
  "memoreba",
]
const DESTAQUE = "cs2-cortex"
const VAGAS = 5

/**
 * Um projeto da vitrine, no bento de sempre (um grande e cinco menores): só a
 * arte, que já traz o logo e o nome do projeto (com o mouse nela, roda o vídeo
 * de apresentação, como na lista de projetos). Os menores ficam em 2:1, um
 * corte leve das artes 16:9, para a vitrine caber na tela com toda a largura.
 */
function CartaoProjeto({
  emBreve,
  indice,
  projeto,
}: {
  emBreve: string
  indice: number
  projeto: Project
}) {
  const destaque = indice === 0
  return (
    <li
      data-mov="subir"
      className={cn(destaque && "md:col-span-2 md:row-span-2")}
    >
      <Card
        asChild
        variant="contorno"
        className="h-full gap-0 overflow-hidden bg-transparent p-0 transition-colors hover:border-foreground/40"
      >
        <Link
          aria-label={projeto.name}
          href={{
            params: { slug: projeto.slug },
            pathname: "/projetos/[slug]",
          }}
        >
          <BannerProjeto
            capa={projeto.cover}
            className={cn(
              "rounded-none border-0",
              destaque ? "md:aspect-auto md:flex-1" : "md:aspect-2/1",
            )}
            emBreve={emBreve}
            sizes={
              destaque
                ? "(min-width: 768px) 56rem, 100vw"
                : "(min-width: 768px) 28rem, 100vw"
            }
            video={projeto.video}
          />
        </Link>
      </Card>
    </li>
  )
}

export async function Projetos() {
  const t = await getTranslations("inicio.projetos")
  const c = await getTranslations("inicio.comandos")
  const p = await getTranslations("projeto")
  const emBreve = p("emBreve")
  const principal = projects.find((projeto) => projeto.slug === DESTAQUE)

  return (
    <section id="projetos" className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      {/* A seção cabe na tela sem rolar: a altura dos cartões vem da largura
          (2:1), então a largura da vitrine segue a altura da janela (três
          linhas, menos o menu e o título); em telas altas, usa a largura
          toda. */}
      <div className="mx-auto md:max-w-[calc(200svh_-_568px)]">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <Comando texto={c("projetos")} className="mb-3" />
            <h2
              data-mov="subir"
              className="text-4xl font-semibold tracking-tight md:text-5xl"
            >
              {t("titulo")}
            </h2>
          </div>
          <Link
            href="/projetos"
            className="font-mono text-sm underline underline-offset-4"
          >
            {t("verTodos")} →
          </Link>
        </div>
        <VitrineSorteada
          destaque={
            principal ? (
              <CartaoProjeto emBreve={emBreve} indice={0} projeto={principal} />
            ) : null
          }
          outros={projects
            .filter((projeto) => projeto.slug !== DESTAQUE)
            .map((projeto) => ({
              arte: Boolean(projeto.cover),
              cartao: (
                <CartaoProjeto emBreve={emBreve} indice={1} projeto={projeto} />
              ),
              slug: projeto.slug,
            }))}
          vagas={VAGAS}
        />
      </div>
    </section>
  )
}
