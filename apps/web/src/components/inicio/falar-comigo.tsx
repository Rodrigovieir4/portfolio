"use client"

import type { MouseEvent } from "react"

import { useLenis } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import { Download } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { alvo, CANAIS } from "./canais"
import { areaDeRolagem } from "./rolagem"
import { rolarAte } from "./rolar-ate"

/** Altura do cabeçalho fixo: o contato para logo abaixo dele (h-16). */
const CABECALHO = 64

/**
 * Botão "Falar comigo" do cabeçalho: leva ao contato, no fim do início.
 * De outra página, navega sem recarregar. Já no início, rola até lá (sem
 * travar nas seções presas), mesmo que o endereço já termine em #contato
 * (aí o Link não faria nada).
 * No hover (ou no foco do teclado), uma bandeja desce embaixo dele com os
 * canais e o currículo, um a um (pedido do Rodrigo, 29/12; antes só o CV
 * deslizava ao lado, de 27/11). Só com mouse: no toque, o botão já leva ao
 * contato. O foco só abre a bandeja quando é do teclado (`:focus-visible`):
 * com o foco comum, ela ficava aberta depois do clique no botão.
 */
export function FalarComigo({
  cv,
  rotulo,
}: {
  cv: { href: string; rotulo: string }
  rotulo: string
}) {
  const lenis = useLenis()

  function aoClicar(evento: MouseEvent<HTMLAnchorElement>) {
    const contato = document.getElementById("contato")
    if (!contato) return
    evento.preventDefault()
    history.replaceState(history.state, "", "#contato")
    // Rola até lá sem travar nas seções presas pelo GSAP (rolar-ate.ts).
    rolarAte(lenis(), () => {
      const area = areaDeRolagem()
      const topo = area?.getBoundingClientRect().top ?? 0
      const rolado = area?.scrollTop ?? scrollY
      return contato.getBoundingClientRect().top - topo + rolado - CABECALHO
    })
  }

  return (
    <div className="group/falar relative flex items-center">
      <Button asChild variant="vinho" size="pilula">
        <Link href={{ hash: "contato", pathname: "/" }} onClick={aoClicar}>
          {rotulo}
        </Link>
      </Button>
      <Bandeja cv={cv} />
    </div>
  )
}

/*
 * A bandeja sai de baixo do botão: a pílula se abre da direita para a
 * esquerda e cada item corre do canto do botão até o seu lugar, com desfoque
 * e uma mola no fim. O CV, mais perto, chega primeiro; o WhatsApp, por
 * último (pedido do Rodrigo, 29/12: a descida de antes não agradou). Na
 * volta, todos recolhem juntos, sem atraso.
 */
const ABRE =
  "[clip-path:inset(0_0_0_100%_round_9999px)] group-has-[:focus-visible]/falar:[clip-path:inset(0_0_0_0_round_9999px)] group-hover/falar:[clip-path:inset(0_0_0_0_round_9999px)]"

// Só o tamanho tem mola. No deslize, a mola passava do lugar e o WhatsApp
// saía cortado pela borda da bandeja (30/12); cor e fundo do hover mudam na
// hora, sem a espera da entrada.
const ITEM =
  "flex h-9 translate-x-(--de) scale-75 items-center justify-center rounded-full text-muted-foreground opacity-0 blur-sm [transition-duration:500ms,500ms,400ms,400ms,150ms,150ms] [transition-property:translate,scale,opacity,filter,color,background-color] [transition-timing-function:var(--ease-out-expo),var(--ease-spring),ease,ease,ease,ease] hover:bg-muted group-hover/falar:translate-x-0 group-hover/falar:scale-100 group-hover/falar:opacity-100 group-hover/falar:blur-none group-has-[:focus-visible]/falar:translate-x-0 group-has-[:focus-visible]/falar:scale-100 group-has-[:focus-visible]/falar:opacity-100 group-has-[:focus-visible]/falar:blur-none"

// De onde cada canal sai (a distância até o CV) e quando, na ordem de CANAIS.
// O atraso vale só para a entrada, não para a cor e o fundo do hover.
const SAIDA = [
  "[--de:12.5rem] group-hover/falar:[transition-delay:120ms,120ms,120ms,120ms,0s,0s] group-has-[:focus-visible]/falar:[transition-delay:120ms,120ms,120ms,120ms,0s,0s]",
  "[--de:10rem] group-hover/falar:[transition-delay:90ms,90ms,90ms,90ms,0s,0s] group-has-[:focus-visible]/falar:[transition-delay:90ms,90ms,90ms,90ms,0s,0s]",
  "[--de:7.5rem] group-hover/falar:[transition-delay:60ms,60ms,60ms,60ms,0s,0s] group-has-[:focus-visible]/falar:[transition-delay:60ms,60ms,60ms,60ms,0s,0s]",
  "[--de:5rem] group-hover/falar:[transition-delay:30ms,30ms,30ms,30ms,0s,0s] group-has-[:focus-visible]/falar:[transition-delay:30ms,30ms,30ms,30ms,0s,0s]",
]

/** Os canais e o CV, embaixo do botão; o pt-3 é a ponte do hover. */
function Bandeja({ cv }: { cv: { href: string; rotulo: string } }) {
  return (
    <div className="pointer-events-none invisible absolute top-full right-0 pt-3 transition-all duration-500 group-hover/falar:pointer-events-auto group-hover/falar:visible group-has-[:focus-visible]/falar:pointer-events-auto group-has-[:focus-visible]/falar:visible max-md:hidden">
      <div
        className={cn(
          "flex items-center gap-1 rounded-full border border-border bg-background/85 p-1.5 shadow-2xl backdrop-blur-xl transition-[clip-path] duration-500 ease-out-expo",
          ABRE,
        )}
      >
        {CANAIS.map((canal, i) => (
          <a
            key={canal.platform}
            href={canal.url}
            {...alvo(canal)}
            aria-label={canal.nome}
            data-marca={canal.platform}
            className={cn(ITEM, SAIDA[i], "w-9 hover:cor-marca")}
          >
            <canal.Icone className="size-4" />
          </a>
        ))}
        <span aria-hidden className="mx-1 h-5 w-px bg-border" />
        <a
          href={cv.href}
          download
          aria-label={cv.rotulo}
          className={cn(
            ITEM,
            "gap-1.5 px-3.5 text-sm text-foreground [--de:1.5rem]",
          )}
        >
          <Download className="size-3.5" />
          CV
        </a>
      </div>
    </div>
  )
}
