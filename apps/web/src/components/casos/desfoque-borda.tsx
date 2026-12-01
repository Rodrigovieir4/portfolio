"use client"

import { useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"
import { ROLAGEM } from "@/components/inicio/rolagem"
import GradualBlur from "@/components/reactbits/gradual-blur"

/**
 * Desfoque na borda de baixo da tela (GradualBlur do React Bits): os cartões
 * somem desfocando ao chegar no fim da janela e o efeito some no fim da
 * página, para o rodapé ficar nítido. Fica fora em máquina fraca, porque o
 * backdrop-filter refaz o desfoque a cada quadro da rolagem.
 */
const nadaMuda = () => () => {}

export function DesfoqueBorda() {
  // No servidor fica desligado; no navegador, liga se a máquina aguenta.
  const ligado = useSyncExternalStore(
    nadaMuda,
    () => !maquinaLeve(),
    () => false,
  )
  if (!ligado) return null
  return (
    <GradualBlur
      target="page"
      position="bottom"
      height="7rem"
      strength={2}
      layers={6}
      curve="bezier"
      autoHide
      // O site rola no ScrollArea, não na janela: é ele que o efeito observa.
      container={ROLAGEM}
      zIndex={40}
    />
  )
}
