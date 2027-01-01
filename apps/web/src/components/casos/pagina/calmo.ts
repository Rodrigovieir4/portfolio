import { useSyncExternalStore } from "react"

import { maquinaLeve } from "@/components/inicio/capacidade"

/*
 * O modo calmo da página de caso: sem movimento ou em máquina fraca.
 */

const PARADO = "(prefers-reduced-motion: reduce)"

const nadaMuda = () => () => {}

/** Sem movimento ou em máquina fraca: tudo parado e aceso. */
export function useCalmo() {
  return useSyncExternalStore(
    nadaMuda,
    () => maquinaLeve() || matchMedia(PARADO).matches,
    () => true,
  )
}
