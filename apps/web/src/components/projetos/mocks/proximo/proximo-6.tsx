"use client"

import Image from "next/image"

import { Link } from "@/i18n/navigation"

import { type PropsMock, linkProjeto, ROTULO } from "../partes"

/*
 * Próximo 6, "capa": uma faixa larga e baixa com a capa do próximo
 * projeto, escurecida, e o nome com o ❯ por cima. No hover, a capa se
 * aproxima devagar, ganha cor e o laser vinho dá a volta na borda. Sem
 * capa, fica um fundo vinho no lugar.
 */

/**
 * A capa numa janela à direita, ampliada a partir da borda direita e
 * sumindo para a esquerda: o texto que as artes trazem à esquerda fica de
 * fora, e o nome do bloco tem o escuro só para ele. A arte entra em duas
 * cores (preto e vinho, multiplicada sobre o vinho), para capa clara e
 * escura darem o mesmo tom; no hover, volta a cor por baixo do vinho.
 */
function Janela({ capa }: { capa?: string }) {
  return (
    <span
      aria-hidden
      className="absolute inset-y-0 right-0 isolate -z-10 w-3/5 overflow-hidden bg-vinho/80 mask-l-from-40% md:w-1/2"
    >
      {capa ? (
        <Image
          src={capa}
          alt=""
          fill
          sizes="(min-width: 768px) 40rem, 60vw"
          className="origin-right scale-150 object-cover mix-blend-multiply brightness-75 grayscale transition-[scale,filter] duration-2000 ease-out-expo group-hover:grayscale-0 motion-safe:group-hover:scale-160"
        />
      ) : (
        <span className="absolute inset-0 bloco-vinho opacity-50" />
      )}
    </span>
  )
}

export function Proximo6({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  if (!alvo) return null
  return (
    <Link
      href={linkProjeto(alvo.slug)}
      className="group relative isolate flex h-56 items-end overflow-hidden rounded-2xl bg-void md:h-72 lg:h-80"
    >
      <Janela capa={alvo.capa} />
      {/* Embaixo, onde fica o nome, escurece um pouco mais (no celular a
          janela chega perto dele). */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-void/80 to-transparent to-60%"
      />
      {/* O fio parado some e o laser entra no lugar dele. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl border border-border transition-opacity duration-700 group-hover:opacity-0 group-focus-visible:opacity-0"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 borda-laser rounded-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
      <span className="flex w-full items-end justify-between gap-6 p-6 md:p-10">
        <span className="flex flex-col gap-3">
          <span className={ROTULO}>
            <span aria-hidden className="text-vinho-claro">
              ❯
            </span>{" "}
            {proximo ? rotulos.proximo : rotulos.anterior}
          </span>
          <span className="text-4xl font-semibold tracking-tighter md:text-7xl">
            {alvo.nome}
          </span>
        </span>
        <span
          aria-hidden
          className="text-3xl text-muted-foreground transition-[translate,color] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-vinho-claro md:text-5xl"
        >
          {proximo ? "→" : "←"}
        </span>
      </span>
    </Link>
  )
}
