"use client"

import { type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { type PropsPagina, ROTULO } from "./partes"

/*
 * A ficha técnica do topo: o estado do projeto (período, mercados e o
 * status, que vira botão para o site quando ele está no ar), papel,
 * cliente e a stack, em linhas finas com o laser na ponta do fio de cima.
 */

type Props = Omit<PropsPagina, "idioma">

/**
 * O fio de cima de um bloco, com um trecho de laser vinho na ponta. Na
 * ficha ele fica à direita, em cima do status (31/12).
 */
function FioLaser({ direita = false }: { direita?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -top-px h-px w-10 bg-vinho-claro luz-vinho-fraca",
        direita ? "right-0" : "left-0",
      )}
    />
  )
}

/** O status: ponto pulsando se está no ar, ou só o texto. */
function Status({ projeto }: Pick<Props, "projeto">) {
  return (
    <>
      {projeto.aoVivo ? (
        <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro" />
      ) : null}
      {projeto.status}
    </>
  )
}

/**
 * Período e mercados à esquerda; o status à direita (pedido, 31/12: antes
 * era o contrário). No ar e com endereço, o status é um botão para o site
 * (pedido, 31/12): pílula vinho translúcida, a seta avança no hover.
 */
function LinhaEstado({ projeto, rotulos }: Props) {
  const site = projeto.aoVivo ? projeto.links.demo : undefined
  return (
    <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-border py-3 font-mono text-xs text-muted-foreground uppercase">
      <span>
        {projeto.periodo}
        <span className="text-vinho-claro"> · </span>
        {projeto.mercados.join(" · ")}
      </span>
      {site ? (
        <a
          href={site}
          target="_blank"
          rel="noreferrer"
          aria-label={`${rotulos.verNoAr} ↗`}
          className="group/noar -my-1 flex items-center gap-2 rounded-full bg-vinho/15 px-2.5 py-1 text-vinho-claro transition-colors duration-300 hover:bg-vinho/35 hover:text-foreground focus-visible:bg-vinho/35"
        >
          <Status projeto={projeto} />
          <span
            aria-hidden
            className="transition-transform duration-300 ease-out-expo group-hover/noar:translate-x-0.5 group-hover/noar:-translate-y-0.5"
          >
            ↗
          </span>
        </a>
      ) : (
        <span
          className={cn(
            "flex items-center gap-2",
            projeto.aoVivo && "text-vinho-claro",
          )}
        >
          <Status projeto={projeto} />
        </span>
      )}
    </p>
  )
}

/** Uma linha da ficha: o rótulo em mono numa coluna fixa e o valor. */
function Linha({ children, rotulo }: { children: ReactNode; rotulo: string }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] items-baseline gap-4 border-b border-border py-3">
      <dt className={ROTULO}>{rotulo}</dt>
      <dd className="text-sm text-pretty text-foreground/85">{children}</dd>
    </div>
  )
}

/**
 * A ficha técnica do topo: linhas finas, valores sem enfeite. A stack corre
 * em linha, quebrando onde precisar (31/12: em duas colunas ela esticava a
 * ficha e o topo não cabia com a mídia na primeira tela).
 */
export function FichaTecnica({
  children,
  className,
  projeto,
  rotulos,
}: Props & { children?: ReactNode; className?: string }) {
  return (
    <div className={cn("relative border-t border-border", className)}>
      <FioLaser direita />
      <LinhaEstado projeto={projeto} rotulos={rotulos} />
      <dl>
        <Linha rotulo={rotulos.papel}>{projeto.papel}</Linha>
        <Linha rotulo={rotulos.cliente}>{projeto.cliente}</Linha>
        <Linha rotulo={rotulos.stack}>
          <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
            {projeto.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Linha>
      </dl>
      {children}
    </div>
  )
}
