"use client"

import { type Locale, profile, t as traduzir } from "@portfolio/content"
import { Magnetic, StatusDot } from "@portfolio/ui"
import gsap from "gsap"
import { Download } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

import { type Canal, alvo, CANAIS } from "../inicio/canais"

/*
 * Cinco CTAs para o fim da página Sobre (mocks de 29/12, trocados por
 * ?cta=1..5): o "Vamos conversar." da home fica só na home. Todos ficam no
 * desenho de terminal do README, sem repetir a lista grande de canais.
 */

const SECAO = "mx-auto max-w-7xl px-4 py-24 lg:px-8 lg:py-32"
const MARCA = "font-mono text-vinho-claro"

function canal(platform: string) {
  return CANAIS.find((item) => item.platform === platform)
}

function useCurriculo() {
  return traduzir(profile.resumeUrl, useLocale() as Locale)
}

/** Copia um texto e lembra qual foi, por dois segundos. */
function useCopiar() {
  const [copiado, setCopiado] = useState<null | string>(null)
  const copiar = (texto: string) => {
    void navigator.clipboard.writeText(texto).then(() => {
      setCopiado(texto)
      setTimeout(() => setCopiado(null), 2000)
    })
  }
  return { copiado, copiar }
}

/** Abre o canal como o link abriria: e-mail na mesma aba, o resto em outra. */
function abrir(url: string) {
  if (url.startsWith("mailto:")) window.location.href = url
  else window.open(url, "_blank", "noreferrer")
}

type Atalho = { nome: string; tecla: string; url: string }

/** As teclas da barra do pager: e, w, l, g e c (currículo). */
function useAtalhos(atalhos: Atalho[]) {
  useEffect(() => {
    const apertar = (evento: KeyboardEvent) => {
      const foco = evento.target as HTMLElement
      const digitando = foco.closest("input, textarea, [contenteditable]")
      if (digitando || evento.ctrlKey || evento.metaKey || evento.altKey) return
      const atalho = atalhos.find((item) => item.tecla === evento.key)
      if (atalho) abrir(atalho.url)
    }
    window.addEventListener("keydown", apertar)
    return () => window.removeEventListener("keydown", apertar)
  }, [atalhos])
}

/**
 * 1. Fim do arquivo: uma frase grande e a barra de status de um pager
 * (`less`), com "(FIM)" em vídeo invertido e um atalho de teclado por canal.
 */
function FimDoArquivo() {
  const t = useTranslations("sobrePagina.cta")
  const curriculo = useCurriculo()
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  const [atalhos] = useState<Atalho[]>(() => [
    ...CANAIS.map((item) => ({
      nome: item.nome,
      tecla: item.platform === "whatsapp" ? "w" : (item.platform[0] ?? ""),
      url: item.url,
    })),
    { nome: rotuloCv, tecla: "c", url: curriculo },
  ])
  useAtalhos(atalhos)

  return (
    <section id="contato" className={SECAO}>
      <p className="max-w-4xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
        {t("fimFrase")}
      </p>
      <div className="mt-14 flex flex-wrap items-center gap-x-7 gap-y-3 border-y border-border py-3 font-mono text-sm">
        <span className="bg-foreground px-1.5 text-background">{t("fim")}</span>
        {atalhos.map((atalho) => (
          <a
            key={atalho.tecla}
            href={atalho.url}
            {...(atalho.url.startsWith("http")
              ? { rel: "noreferrer", target: "_blank" }
              : {})}
            className="group flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
          >
            <kbd className="rounded border border-border px-1.5 text-xs transition-colors group-hover:border-vinho-claro group-hover:text-vinho-claro">
              {atalho.tecla}
            </kbd>
            {atalho.nome}
          </a>
        ))}
        <span className="ml-auto text-xs text-muted-foreground max-md:hidden">
          {t("teclas")}
        </span>
      </div>
    </section>
  )
}

/** Uma linha do bloco de código: `$ canal  contato  [ação]`. */
function LinhaCodigo({
  acao,
  item,
}: {
  acao: { copiado: boolean; rotulo: string; usar: () => void }
  item: { comando: string; valor: string }
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
      <span className="w-24 shrink-0 text-muted-foreground">
        <span className={MARCA}>$</span> {item.comando}
      </span>
      <span className="min-w-0 break-all">{item.valor}</span>
      <button
        type="button"
        onClick={acao.usar}
        className="ml-auto text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-vinho-claro hover:underline"
      >
        [{acao.rotulo}
        {acao.copiado ? " ✓" : ""}]
      </button>
    </li>
  )
}

/**
 * 2. O README continua: uma seção "## Contato" na mesma janela, com um bloco
 * de código, uma linha por canal, e o botão de copiar ou abrir em cada uma.
 */
function SecaoNoReadme() {
  const t = useTranslations("sobrePagina.cta")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const { copiado, copiar } = useCopiar()
  const curriculo = useCurriculo()
  const linhas = CANAIS.map((item) => ({ item, valor: item.handle }))

  return (
    <section id="contato" className={SECAO}>
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <p className="border-b border-border px-5 py-3.5 font-mono text-xs text-muted-foreground">
          ~/rodrigo-vieira/README.md
        </p>
        <div className="flex flex-col gap-6 p-6 md:p-10">
          <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
            <span aria-hidden className={MARCA}>
              ##{" "}
            </span>
            {t("contatoTitulo")}
          </h2>
          <p className="flex items-center gap-2 text-lg text-muted-foreground">
            <StatusDot />
            {disponivel}. {t("contatoFrase")}
          </p>
          <ul className="divide-y divide-border rounded-xl border border-border bg-background/60 px-5 py-2 font-mono text-sm">
            {linhas.map(({ item, valor }) => {
              const copia = item.platform === "email"
              return (
                <LinhaCodigo
                  key={item.platform}
                  item={{ comando: item.platform, valor }}
                  acao={{
                    copiado: copiado === valor,
                    rotulo: copia
                      ? t(copiado === valor ? "copiado" : "copiar")
                      : t("abrir"),
                    usar: () => (copia ? copiar(valor) : abrir(item.url)),
                  }}
                />
              )
            })}
            <LinhaCodigo
              item={{
                comando: "curl -O",
                valor: curriculo.split("/").pop() ?? "",
              }}
              acao={{
                copiado: false,
                rotulo: t("baixar"),
                usar: () => window.open(curriculo, "_blank", "noreferrer"),
              }}
            />
          </ul>
        </div>
      </div>
    </section>
  )
}

/**
 * 3. Prompt: a pessoa escreve a primeira linha da conversa ali mesmo, num
 * campo com cara de terminal, e manda por e-mail ou WhatsApp já preenchido.
 */
function Prompt() {
  const t = useTranslations("sobrePagina.cta")
  const [texto, setTexto] = useState("")
  const email = profile.socials.find((item) => item.platform === "email")
  const whats = canal("whatsapp")
  const mensagem = encodeURIComponent(texto || t("promptExemplo"))
  const botao =
    "rounded-full border border-border px-5 py-2.5 font-mono text-sm transition-colors hover:border-vinho-claro hover:text-vinho-claro"

  return (
    <section id="contato" className={SECAO}>
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card p-6 md:p-10">
        <p className="font-mono text-sm text-muted-foreground">
          <span className={MARCA}>❯</span> ./contato.sh
        </p>
        <label
          htmlFor="primeira-linha"
          className="mt-8 block text-2xl font-semibold tracking-tight md:text-3xl"
        >
          {t("promptRotulo")}
        </label>
        <div className="mt-6 flex items-start gap-3 font-mono text-lg">
          <span aria-hidden className={MARCA}>
            ❯
          </span>
          <textarea
            id="primeira-linha"
            rows={2}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder={t("promptExemplo")}
            className="w-full resize-none bg-transparent caret-vinho-claro outline-none placeholder:text-muted-foreground/60"
          />
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            className={botao}
            href={`${email?.url ?? ""}?subject=${encodeURIComponent(t("assunto"))}&body=${mensagem}`}
          >
            {t("porEmail")} →
          </a>
          {whats ? (
            <a
              className={botao}
              href={`${whats.url}?text=${mensagem}`}
              rel="noreferrer"
              target="_blank"
            >
              {t("porWhatsapp")} →
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Os canais pequenos, em linha, embaixo do CTA principal. */
function CanaisEmLinha({ curriculo }: { curriculo: string }) {
  const rotuloCv = useTranslations("inicio.contato")("curriculo")
  const link =
    "flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 font-mono text-sm">
      {CANAIS.filter((item) => item.platform !== "email").map((item: Canal) => (
        <a key={item.platform} href={item.url} {...alvo(item)} className={link}>
          <item.Icone className="size-4" />
          {item.nome}
        </a>
      ))}
      <a href={curriculo} download className={link}>
        <Download className="size-4" />
        {rotuloCv}
      </a>
    </div>
  )
}

/**
 * 4. O e-mail em letras enormes: clicar copia o endereço, e os outros
 * canais ficam pequenos, numa linha embaixo.
 */
function EmailGrande() {
  const t = useTranslations("sobrePagina.cta")
  const disponivel = useTranslations("inicio.abertura")("disponivel")
  const { copiado, copiar } = useCopiar()
  const curriculo = useCurriculo()
  const endereco = canal("email")?.handle ?? ""

  return (
    <section id="contato" className={SECAO}>
      <p className="flex items-center gap-2 font-mono text-sm text-muted-foreground">
        <StatusDot />
        {disponivel}
      </p>
      <button
        type="button"
        onClick={() => copiar(endereco)}
        className="group mt-8 block text-left text-4xl font-semibold tracking-tight break-all md:text-6xl lg:text-7xl"
      >
        <span className="decoration-vinho-claro decoration-2 underline-offset-8 group-hover:underline">
          {endereco}
        </span>
      </button>
      <p className="mt-4 font-mono text-sm text-muted-foreground">
        <span className={MARCA}>❯</span>{" "}
        {copiado ? `${t("copiado")} ✓` : t("emailFrase")}
      </p>
      <div className="mt-12 border-t border-border pt-6">
        <CanaisEmLinha curriculo={curriculo} />
      </div>
    </section>
  )
}

/** Faixa que corre sem parar; parada com menos movimento pedido. */
function useLetreiro() {
  const faixa = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.to(faixa.current, {
        duration: 28,
        ease: "none",
        repeat: -1,
        xPercent: -50,
      })
    })
    return () => mm.revert()
  }, [])
  return faixa
}

/**
 * 5. Letreiro: a disponibilidade corre em letras vazadas, de ponta a ponta,
 * e no meio um botão redondo e magnético abre o e-mail.
 */
function Letreiro() {
  const faixa = useLetreiro()
  const curriculo = useCurriculo()
  const abertura = useTranslations("inicio.abertura")
  const frase = `${abertura("disponivel")} ❯ `
  const email = canal("email")

  return (
    <section id="contato" className="overflow-hidden py-24 lg:py-32">
      <div ref={faixa} aria-hidden className="flex w-max whitespace-nowrap">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="pr-8 text-6xl font-semibold tracking-tight text-transparent [-webkit-text-stroke:1px_var(--color-muted-foreground)] md:text-8xl"
          >
            {frase}
          </span>
        ))}
      </div>
      <div className="mx-auto mt-14 flex max-w-7xl flex-col items-center gap-10 px-4 lg:px-8">
        <Magnetic>
          <a
            href={email?.url}
            className="flex size-40 items-center justify-center rounded-full bg-vinho text-center font-mono text-sm text-foreground transition-colors hover:bg-vinho-claro md:size-48"
          >
            {abertura("falar")} →
          </a>
        </Magnetic>
        <CanaisEmLinha curriculo={curriculo} />
      </div>
    </section>
  )
}

export const CTAS = [FimDoArquivo, SecaoNoReadme, Prompt, EmailGrande, Letreiro]
