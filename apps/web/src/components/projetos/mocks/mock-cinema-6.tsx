"use client"

import { motion } from "motion/react"
import { type ReactNode } from "react"

import { CartaoCaso } from "@/components/casos/cartao-caso"
import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { Topo } from "./mock-cinema"
import {
  type PropsMock,
  type Vizinho,
  linkProjeto,
  Numero,
  ROTULO,
  Surgir,
} from "./partes"

/*
 * Mock 6, "silêncio": o cinema (mock 1) com o mínimo de peças. O que muda:
 * a Ficha vira uma linha só em mono embaixo do topo (papel, cliente e as
 * quatro primeiras da stack); a faixa da stack sai; história e destaques
 * correm numa coluna só, sem o rótulo preso à esquerda; os números ficam
 * numa fileira menor, sem caixa; os casos em duas colunas de cartões
 * maiores; e o fim tem anterior e próximo lado a lado, discretos. O topo e
 * a mídia são os do cinema. O detalhe que costura tudo é o fio: cinza, com
 * a ponta acesa em vinho, que corre quando a seção aparece.
 */

const EASE = [0.16, 1, 0.3, 1] as const

/** O fio das seções, com a ponta em vinho que corre ao aparecer. */
function Fio() {
  return (
    <div aria-hidden className="relative h-px bg-border">
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ margin: "-10% 0px", once: true }}
        transition={{ duration: 1.4, ease: EASE }}
        className="absolute inset-y-0 left-0 w-12 origin-left bg-vinho-claro luz-vinho-fraca"
      />
    </div>
  )
}

/** Fio em cima e o rótulo em mono embaixo: a cabeça de cada seção. */
function Cabeca({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <Fio />
      <h2 className={ROTULO}>{children}</h2>
    </div>
  )
}

/** Papel, cliente e a stack curta numa linha só, no lugar da Ficha. */
function LinhaFicha({ projeto }: Pick<PropsMock, "projeto">) {
  const [cliente = "", ...vinculo] = projeto.cliente.split(" · ")
  const itens = [
    projeto.papel,
    cliente,
    // "DBC Software · via DBC Software": numa linha só, o nome uma vez basta.
    ...vinculo.filter((parte) => !cliente || !parte.includes(cliente)),
    ...projeto.stack.slice(0, 4),
  ].filter(Boolean)
  return (
    <p className="font-mono text-xs leading-loose text-muted-foreground">
      {itens.map((item, i) => (
        <span key={item}>
          {/* O ponto fica no fim da linha quando quebra, nunca no começo. */}
          <span className="whitespace-nowrap">
            {item}
            {i < itens.length - 1 ? (
              <span aria-hidden className="mx-3 text-vinho-claro">
                ·
              </span>
            ) : null}
          </span>{" "}
        </span>
      ))}
    </p>
  )
}

/** O primeiro parágrafo como abertura; o resto mais baixo e apagado. */
function Texto({ descricao }: { descricao: string[] }) {
  return (
    <div className="flex flex-col gap-6">
      {descricao.map((paragrafo, i) => (
        <Surgir key={paragrafo}>
          <p
            className={
              i === 0
                ? "text-2xl leading-snug tracking-tight text-pretty md:text-3xl"
                : "text-lg leading-relaxed text-pretty text-muted-foreground"
            }
          >
            {paragrafo}
          </p>
        </Surgir>
      ))}
    </div>
  )
}

/** Os destaques em lista simples, com o número fino em vinho. */
export function Destaques({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.destaques.length === 0) return null
  return (
    <Surgir className="flex flex-col gap-8">
      <Cabeca>{rotulos.destaques}</Cabeca>
      <ol className="flex flex-col gap-4">
        {projeto.destaques.map((item, i) => (
          <li
            key={item}
            className="grid grid-cols-[2.5rem_1fr] items-baseline text-lg text-pretty text-foreground/85"
          >
            <span className="font-mono text-xs text-vinho-claro tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            {item}
          </li>
        ))}
      </ol>
    </Surgir>
  )
}

/** Os números numa fileira, menores que no cinema, rótulo embaixo. */
function Numeros({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <section className="flex flex-col gap-10">
      <Cabeca>{rotulos.numeros}</Cabeca>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
        {projeto.metricas.map((m, i) => (
          <Surgir
            key={m.rotulo}
            atraso={i * 0.08}
            className="flex flex-col-reverse gap-3"
          >
            <dt className="max-w-40 font-mono text-xs leading-relaxed text-muted-foreground">
              {m.rotulo}
            </dt>
            <dd className="font-numeros text-5xl leading-none">
              <Numero valor={m.valor} />
            </dd>
          </Surgir>
        ))}
      </dl>
    </section>
  )
}

/**
 * Os casos em duas colunas de cartões maiores. O último, se sobrar sozinho
 * na fileira, ocupa as duas, deitado, para a grade não ficar manca.
 */
function Casos({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { casos } = projeto
  if (casos.length === 0) return null
  return (
    <section className="flex flex-col gap-10">
      <Cabeca>{rotulos.casos}</Cabeca>
      <ul className="grid gap-6 md:grid-cols-2">
        {casos.map((caso, i) => {
          const sozinho = i === casos.length - 1 && i % 2 === 0
          return (
            <li key={caso.slug} className={cn(sozinho && "md:col-span-2")}>
              <CartaoCaso
                caso={caso}
                inteira={sozinho}
                ler={rotulos.ler}
                tamanhos={
                  sozinho
                    ? "(min-width: 1280px) 76rem, 100vw"
                    : "(min-width: 1280px) 38rem, (min-width: 768px) 50vw, 100vw"
                }
                className={cn(
                  "aspect-4/5 md:aspect-4/3",
                  sozinho && "md:aspect-auto md:h-[28rem]",
                )}
              />
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Um lado do rodapé: rótulo, nome e o laser que corre no sentido da seta. */
function Lado({
  alvo,
  direita = false,
  rotulo,
}: {
  alvo: Vizinho
  direita?: boolean
  rotulo: string
}) {
  const seta = (
    <span
      aria-hidden
      className={cn(
        "text-muted-foreground transition-[translate,color] duration-500 ease-out-expo group-hover:text-vinho-claro",
        direita ? "group-hover:translate-x-2" : "group-hover:-translate-x-2",
      )}
    >
      {direita ? "→" : "←"}
    </span>
  )
  return (
    <Link
      href={linkProjeto(alvo.slug)}
      className={cn(
        "group flex flex-col gap-3",
        direita && "col-start-2 items-end text-right",
      )}
    >
      <span className={ROTULO}>{rotulo}</span>
      <span className="relative flex items-baseline gap-3 pb-3 text-xl font-semibold tracking-tight transition-colors duration-500 group-hover:text-vinho-claro md:text-3xl">
        {direita ? null : seta}
        {alvo.nome}
        {direita ? seta : null}
        <span
          aria-hidden
          className={cn(
            "absolute inset-x-0 bottom-0 h-px scale-x-0 bg-vinho-claro luz-vinho-fraca transition-transform duration-700 ease-out-expo group-hover:scale-x-100",
            direita ? "origin-left" : "origin-right",
          )}
        />
      </span>
    </Link>
  )
}

/** Anterior à esquerda, próximo à direita; no primeiro e no último, um só. */
export function Vizinhos({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { anterior, proximo } = projeto.vizinhos
  if (!anterior && !proximo) return null
  return (
    <nav className="grid grid-cols-2 gap-x-6 border-t border-border pt-10">
      {anterior ? <Lado alvo={anterior} rotulo={rotulos.anterior} /> : null}
      {proximo ? (
        <Lado alvo={proximo} direita rotulo={rotulos.proximo} />
      ) : null}
    </nav>
  )
}

export function MockCinema6({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-28 md:gap-40">
      <div className="flex flex-col gap-14 md:gap-20">
        <Topo projeto={projeto} rotulos={rotulos} />
        <div className="flex flex-col gap-6">
          <LinhaFicha projeto={projeto} />
          <Surgir>
            <MidiaProjeto
              capa={projeto.capa}
              fotos={projeto.fotos}
              idioma={idioma}
              nome={projeto.nome}
              rotulos={rotulos.midia}
              video={projeto.video}
            />
          </Surgir>
        </div>
      </div>
      {/* A coluna de leitura: história, destaques e números, mais juntos. */}
      <div className="flex max-w-3xl flex-col gap-20 md:gap-28">
        <Texto descricao={projeto.descricao} />
        <Destaques projeto={projeto} rotulos={rotulos} />
        <Numeros projeto={projeto} rotulos={rotulos} />
      </div>
      <Casos projeto={projeto} rotulos={rotulos} />
      <Vizinhos projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
