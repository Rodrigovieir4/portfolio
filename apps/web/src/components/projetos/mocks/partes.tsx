"use client"

import { motion } from "motion/react"
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react"

import { type CasoCartao, CartaoCaso } from "@/components/casos/cartao-caso"
import { areaDeRolagem } from "@/components/inicio/rolagem"
import { type RotulosMidia } from "@/components/projetos/midia-projeto"
import CountUp from "@/components/reactbits/count-up"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/*
 * Peças comuns aos 5 mocks da página de cada projeto (30/12). Pedido do
 * Rodrigo: "mocks de vários tipos das páginas de cada projeto, usando
 * outras bibliotecas, React Bits, bem bonita, autêntica, vendo os estilos
 * das outras páginas". Saem quando ele escolher.
 */

export interface Vizinho {
  capa?: string
  nome: string
  slug: string
}

/** O projeto já traduzido, pronto para qualquer mock desenhar. */
export interface ProjetoMock {
  aoVivo: boolean
  capa?: string
  casos: CasoCartao[]
  cliente: string
  descricao: string[]
  destaques: string[]
  fotos: string[]
  links: { codigo?: string; demo?: string; privado: boolean }
  mercados: string[]
  metricas: { rotulo: string; valor: string }[]
  nome: string
  papel: string
  periodo: string
  resumo: string
  slug: string
  stack: string[]
  status: string
  video?: string
  vizinhos: { anterior?: Vizinho; proximo?: Vizinho }
}

export interface RotulosProjetoMock {
  anterior: string
  casos: string
  cliente: string
  codigo: string
  codigoPrivado: string
  destaques: string
  ler: string
  midia: RotulosMidia
  numeros: string
  papel: string
  proximo: string
  stack: string
  verNoAr: string
  voltar: string
  /** "Voltar", na dica do ❯ do topo da montagem. */
  voltarCurto: string
}

export interface PropsMock {
  idioma: "en" | "es" | "pt"
  projeto: ProjetoMock
  rotulos: RotulosProjetoMock
}

export const ROTULO =
  "font-mono text-xs tracking-widest text-muted-foreground uppercase"

export const linkProjeto = (slug: string) =>
  ({ params: { slug }, pathname: "/projetos/[slug]" }) as const

/** Sobe e aparece quando entra na tela (motion), uma vez só. */
export function Surgir({
  atraso = 0,
  children,
  className,
}: {
  atraso?: number
  children: ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ filter: "blur(6px)", opacity: 0, y: 24 }}
      whileInView={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      viewport={{ margin: "-10% 0px", once: true }}
      transition={{ delay: atraso, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** "← Todos os projetos". */
export function Voltar({ rotulos }: Pick<PropsMock, "rotulos">) {
  return (
    <Link
      href="/projetos"
      className="font-mono text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      ← {rotulos.voltar}
    </Link>
  )
}

/** Status (ponto vinho pulsando quando está no ar), período e mercados. */
export function Status({
  className,
  projeto,
}: Pick<PropsMock, "projeto"> & { className?: string }) {
  return (
    <p
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground uppercase",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center gap-2",
          projeto.aoVivo && "text-vinho-claro",
        )}
      >
        {projeto.aoVivo ? (
          <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro" />
        ) : null}
        {projeto.status}
      </span>
      <span>{projeto.periodo}</span>
      <span>{projeto.mercados.join(" · ")}</span>
    </p>
  )
}

/** "← Todos os projetos" e a linha de status embaixo. */
export function Meta({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  return (
    <div className="flex flex-col gap-6">
      <Voltar rotulos={rotulos} />
      <Status projeto={projeto} />
    </div>
  )
}

/** Ver no ar, o código ou o aviso de código privado. */
export function Acoes({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { codigo, demo, privado } = projeto.links
  return (
    <div className="flex flex-wrap items-center gap-4">
      {demo ? (
        <a
          href={demo}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-vinho px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-vinho-claro"
        >
          {rotulos.verNoAr} ↗
        </a>
      ) : null}
      {privado ? (
        <span className="font-mono text-xs text-muted-foreground">
          <span className="text-vinho-claro">❯</span> {rotulos.codigoPrivado}
        </span>
      ) : null}
      {!privado && codigo ? (
        <a
          href={codigo}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          {rotulos.codigo} ↗
        </a>
      ) : null}
    </div>
  )
}

/**
 * Um número do projeto contando quando aparece (CountUp do React Bits). Só
 * conta quando é inteiro; "2,7 MB" ou "R$ 42k+" ficam como estão, porque o
 * CountUp escreve decimal com ponto.
 */
export function Numero({
  className,
  valor,
}: {
  className?: string
  valor: string
}) {
  const partes = /^(\D*?)(\d+)(\D*)$/.exec(valor)
  if (!partes) return <span className={className}>{valor}</span>
  const [, antes = "", numero = "0", depois = ""] = partes
  return (
    <CountUp
      to={Number(numero)}
      prefix={antes}
      suffix={depois}
      duration={1.6}
      easing="expo"
      className={className}
    />
  )
}

/**
 * Os casos do projeto, com o cartão da página de casos. `discreto` troca o
 * título grande pelo rótulo em mono sobre um fio, como no Próximo.
 */
export function Casos({
  discreto = false,
  projeto,
  rotulos,
}: Omit<PropsMock, "idioma"> & { discreto?: boolean }) {
  if (projeto.casos.length === 0) return null
  return (
    <section
      className={cn(
        "flex flex-col gap-8",
        discreto && "border-t border-border pt-10",
      )}
    >
      <h2
        className={
          discreto
            ? ROTULO
            : "text-4xl font-semibold tracking-tight md:text-5xl"
        }
      >
        {rotulos.casos}
      </h2>
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projeto.casos.map((caso) => (
          <li key={caso.slug}>
            <CartaoCaso caso={caso} className="aspect-4/5" ler={rotulos.ler} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/** O próximo projeto, grande, com o laser embaixo no hover. */
export function Proximo({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  if (!alvo) return null
  return (
    <Link
      href={linkProjeto(alvo.slug)}
      className="group relative flex flex-col gap-2 border-t border-border pt-10"
    >
      <span className={ROTULO}>
        {proximo ? rotulos.proximo : rotulos.anterior}
      </span>
      <span className="flex items-baseline justify-between gap-6 text-5xl font-semibold tracking-tight transition-colors group-hover:text-vinho-claro md:text-8xl">
        {alvo.nome}
        <span
          aria-hidden
          className="transition-transform duration-500 ease-out-expo group-hover:translate-x-3"
        >
          →
        </span>
      </span>
      <span
        aria-hidden
        className="h-px origin-left scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100"
      />
    </Link>
  )
}

/**
 * A área que rola o site (não é a janela), para quem segue a rolagem, como
 * o ScrollVelocity. `null` até montar.
 */
export function useAreaDeRolagem() {
  const ref = useRef<HTMLElement | null>(null)
  const [pronta, setPronta] = useState(false)
  useEffect(() => {
    ref.current = areaDeRolagem()
    setPronta(ref.current !== null)
  }, [])
  return pronta ? (ref as RefObject<HTMLElement>) : null
}

/** Papel, cliente e a stack inteira, em linhas de rótulo e valor. */
export function Ficha({
  className,
  projeto,
  rotulos,
  stack = true,
}: Omit<PropsMock, "idioma"> & { className?: string; stack?: boolean }) {
  const linhas = [
    [rotulos.papel, projeto.papel],
    [rotulos.cliente, projeto.cliente],
  ] as const
  return (
    <dl className={cn("flex flex-col gap-6", className)}>
      {linhas.map(([rotulo, valor]) => (
        <div key={rotulo} className="flex flex-col gap-1.5">
          <dt className={ROTULO}>{rotulo}</dt>
          <dd className="text-pretty text-foreground/85">{valor}</dd>
        </div>
      ))}
      <div className={cn("flex flex-col gap-2", !stack && "hidden")}>
        <dt className={ROTULO}>{rotulos.stack}</dt>
        <dd className="flex flex-wrap gap-1.5">
          {projeto.stack.map((item) => (
            <span
              key={item}
              className="rounded-full border border-border px-2.5 py-1 font-mono text-xs text-muted-foreground"
            >
              {item}
            </span>
          ))}
        </dd>
      </div>
    </dl>
  )
}

/** O vídeo de apresentação solto, com a mesma legenda da página atual. */
export function Video({
  className,
  idioma,
  projeto,
  rotulos,
}: PropsMock & { className?: string }) {
  return (
    <video
      src={projeto.video}
      poster={projeto.capa}
      controls
      playsInline
      preload="metadata"
      className={className}
    >
      {/* Sem fala: o texto já está na tela; a legenda avisa a trilha. */}
      <track
        kind="captions"
        src={`/projetos/legenda-${idioma}.vtt`}
        srcLang={idioma}
        label={rotulos.midia.legenda}
      />
    </video>
  )
}
