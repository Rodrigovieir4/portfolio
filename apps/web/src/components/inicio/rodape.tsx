import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { StatusDot } from "@portfolio/ui"
import { Download } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { Link } from "@/i18n/navigation"

import { PAGINAS } from "./cabecalho"
import { alvo, CANAIS } from "./canais"

/** Rótulo pequeno de cada coluna, em mono, como os comandos do site. */
function Rotulo({ children }: { children: string }) {
  return (
    <span className="font-mono text-xs text-muted-foreground uppercase">
      {children}
    </span>
  )
}

/** Os canais, com ícone e a cor de cada um no hover. */
function Contatos({ rotulo }: { rotulo: string }) {
  return (
    <div className="flex flex-col gap-3 md:col-span-3">
      <Rotulo>{rotulo}</Rotulo>
      <ul className="flex flex-col gap-2 text-sm">
        {CANAIS.map((canal) => (
          <li key={canal.platform} data-marca={canal.platform}>
            <a
              href={canal.url}
              {...alvo(canal)}
              className="group flex items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
            >
              <canal.Icone className="size-4 transition-colors group-hover:cor-marca" />
              {canal.nome}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * A última linha: o ano e o botão de baixar o currículo (escolha do Rodrigo,
 * 29/11). Mesma grade de cima: o ano embaixo da marca e o currículo na coluna
 * dos contatos, com o ícone na mesma linha dos ícones deles.
 */
async function LinhaFinal() {
  const contato = await getTranslations("inicio.contato")
  const cv = traduzir(profile.resumeUrl, (await getLocale()) as Locale)
  return (
    <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-4 px-4 py-5 font-mono text-xs text-muted-foreground md:grid-cols-12 md:items-center lg:px-8">
      <span className="md:col-span-9">
        © {new Date().getFullYear()} {profile.name}
      </span>
      <a
        href={cv}
        download
        className="flex w-fit items-center gap-3 transition-colors hover:text-vinho-claro md:col-span-3"
      >
        <Download className="size-4" />
        {contato("curriculo")}
      </a>
    </div>
  )
}

/**
 * O rodapé com a cara do site (pedido do Rodrigo, 27/11): a marca de
 * terminal, o cargo e o selo de disponível; a navegação com a barra vinho do
 * cabeçalho; os canais com ícone e a cor de cada um no hover; e uma linha com
 * o ano e o botão de baixar o currículo. Discreto e compacto, com o
 * mesmo fundo do cabeçalho (pedido dele, 28/11: a névoa vinho chamava
 * atenção demais).
 */
export async function Rodape() {
  const t = await getTranslations("rodape")
  const nav = await getTranslations("inicio.nav")
  const abertura = await getTranslations("inicio.abertura")

  return (
    <footer className="bg-background/60 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-12 pb-6 md:grid-cols-12 lg:px-8">
        <div className="flex flex-col gap-3 md:col-span-6">
          <Link
            href="/"
            className="w-fit font-mono text-lg font-semibold transition-opacity hover:opacity-80"
          >
            <span className="text-vinho-claro">❯</span> rodrigo-vieira
          </Link>
          <p className="text-sm text-muted-foreground">
            {abertura("rotulo")} · {profile.location.city},{" "}
            {profile.location.state}
          </p>
          <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
            <StatusDot />
            {abertura("disponivel")}
          </p>
        </div>
        <nav className="flex flex-col gap-3 md:col-span-3">
          <Rotulo>{t("navegar")}</Rotulo>
          <ul className="flex flex-col gap-2 text-sm">
            {[
              ...PAGINAS,
              ["ideias", "/ideias"] as const,
              ["jogar", "/jogo"] as const,
            ].map(([chave, rota]) => (
              <li key={chave}>
                <Link
                  href={rota}
                  // Só a cor da letra muda, como no "Jogar o portfólio".
                  className="text-muted-foreground transition-colors hover:text-vinho-claro focus-visible:text-vinho-claro"
                >
                  {nav(chave)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Contatos rotulo={t("contato")} />
      </div>
      <LinhaFinal />
    </footer>
  )
}
