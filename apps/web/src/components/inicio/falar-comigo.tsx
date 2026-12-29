"use client"

import type { MouseEvent } from "react"

import { useLenis } from "@portfolio/ui"
import { Button } from "@portfolio/ui/components/button"
import { Download } from "lucide-react"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { alvo, CANAIS } from "./canais"

/** Altura do cabeçalho fixo: o contato para logo abaixo dele (h-16). */
const CABECALHO = 64

/**
 * Botão "Falar comigo" do cabeçalho: leva ao contato, no fim do início.
 * De outra página, navega sem recarregar. Já no início, salta até lá direto,
 * mesmo que o endereço já termine em #contato (aí o Link não faria nada).
 * No hover (ou no foco do teclado), uma bandeja desce embaixo dele com os
 * canais e o currículo, um a um (pedido do Rodrigo, 29/12; antes só o CV
 * deslizava ao lado, de 27/11). Só com mouse: no toque, o botão já leva ao
 * contato.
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
    const instancia = lenis()
    // Salta direto: rolar suave atravessa as seções presas pelo GSAP, que
    // engasgam no caminho (pedido do Rodrigo, 28/11).
    if (instancia) {
      instancia.scrollTo(contato, { immediate: true, offset: -CABECALHO })
    } else contato.scrollIntoView({ behavior: "instant" })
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
  "[clip-path:inset(0_0_0_100%_round_9999px)] group-focus-within/falar:[clip-path:inset(0_0_0_0_round_9999px)] group-hover/falar:[clip-path:inset(0_0_0_0_round_9999px)]"

const ITEM =
  "flex h-9 translate-x-(--de) scale-75 items-center justify-center rounded-full text-muted-foreground opacity-0 blur-sm transition duration-500 ease-spring hover:bg-muted group-focus-within/falar:translate-x-0 group-focus-within/falar:scale-100 group-focus-within/falar:opacity-100 group-focus-within/falar:blur-none group-hover/falar:translate-x-0 group-hover/falar:scale-100 group-hover/falar:opacity-100 group-hover/falar:blur-none"

// De onde cada canal sai (a distância até o CV) e quando, na ordem de CANAIS.
const SAIDA = [
  "[--de:12.5rem] group-focus-within/falar:delay-[120ms] group-hover/falar:delay-[120ms]",
  "[--de:10rem] group-focus-within/falar:delay-[90ms] group-hover/falar:delay-[90ms]",
  "[--de:7.5rem] group-focus-within/falar:delay-[60ms] group-hover/falar:delay-[60ms]",
  "[--de:5rem] group-focus-within/falar:delay-[30ms] group-hover/falar:delay-[30ms]",
]

/** Os canais e o CV, embaixo do botão; o pt-3 é a ponte do hover. */
function Bandeja({ cv }: { cv: { href: string; rotulo: string } }) {
  return (
    <div className="pointer-events-none invisible absolute top-full right-0 pt-3 transition-all duration-500 group-focus-within/falar:pointer-events-auto group-focus-within/falar:visible group-hover/falar:pointer-events-auto group-hover/falar:visible max-md:hidden">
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
