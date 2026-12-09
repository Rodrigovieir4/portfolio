"use client"

import type { ComponentProps, RefObject } from "react"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"

import { Detalhe, doisDigitos, GaleriaCasos, Setas } from "./galeria-casos"
import { Destaque, Fatias, Indice, Mosaico, Trilho } from "./galeria-vistas"
import { modulo, useAvancar, usePassagem } from "./use-faixa"

/**
 * Cinco outros carrosséis de casos para o Rodrigo comparar com o atual
 * (09/12: "ainda não gostei totalmente, mas não sei dizer o que é"). Troca
 * pelo endereço: `?galeria=fatias`, `indice`, `trilho`, `destaque` ou
 * `mosaico`; sem nada, o atual. Escolhido um, os outros saem.
 */
const VISTAS = {
  destaque: Destaque,
  fatias: Fatias,
  indice: Indice,
  mosaico: Mosaico,
  trilho: Trilho,
}
type NomeVista = keyof typeof VISTAS

const semAviso = () => () => {}
function vistaDoEndereco(): NomeVista | null {
  const pedida = new URLSearchParams(location.search).get("galeria") ?? ""
  return pedida in VISTAS ? (pedida as NomeVista) : null
}

/** O que cada vista recebe: o caso ativo, o anterior e o clique. */
export interface Mock {
  anterior: number
  ativo: number
  /** No ativo, abre o detalhe; em outro, centra nele. */
  clicar: (indice: number) => void
  /** 1 quando andou para a frente, -1 para trás. */
  sentido: -1 | 1
}

/** Como no atual: rolar a página com a seção presa anda 4 casos. */
const NA_TRAVA = 4

function useRolarPagina({
  alvoRef,
  andar,
}: {
  alvoRef: RefObject<HTMLDivElement | null>
  andar: (passos: number) => void
}) {
  useEffect(() => {
    const secao = alvoRef.current?.closest('[data-mov="arco"]')
    if (!secao) return
    let antes: null | number = null
    let resto = 0
    const rolar = (evento: Event) => {
      const progresso = (evento as CustomEvent<number>).detail
      if (antes !== null) resto += (progresso - antes) * NA_TRAVA
      antes = progresso
      const passos = Math.trunc(resto)
      if (!passos) return
      resto -= passos
      andar(passos)
    }
    secao.addEventListener("rolar-casos", rolar)
    return () => secao.removeEventListener("rolar-casos", rolar)
  }, [alvoRef, andar])
}

/** As setas do teclado valem com o foco em qualquer ponto da galeria. */
function useTeclado({
  alvoRef,
  andar,
}: {
  alvoRef: RefObject<HTMLDivElement | null>
  andar: (passos: number) => void
}) {
  useEffect(() => {
    const raiz = alvoRef.current
    if (!raiz) return
    const tecla = (evento: KeyboardEvent) => {
      if (evento.key === "ArrowRight") andar(1)
      else if (evento.key === "ArrowLeft") andar(-1)
      else return
      evento.preventDefault()
    }
    raiz.addEventListener("keydown", tecla)
    return () => raiz.removeEventListener("keydown", tecla)
  }, [alvoRef, andar])
}

/** O caso ativo, a passagem sozinha, a rolagem, o teclado e o detalhe. */
function useMock(total: number) {
  const passagem = usePassagem()
  const { mexer } = passagem
  const [estado, setEstado] = useState({ anterior: 0, ativo: 0, sentido: 1 })
  const [detalhe, setDetalhe] = useState(false)

  const andar = useCallback(
    (passos: number) =>
      setEstado(({ ativo }) => ({
        anterior: ativo,
        ativo: modulo(ativo + passos, total),
        sentido: passos < 0 ? -1 : 1,
      })),
    [total],
  )
  const mexerEAndar = useCallback(
    (passos: number) => {
      mexer()
      andar(passos)
    },
    [andar, mexer],
  )
  useRolarPagina({ alvoRef: passagem.alvoRef, andar: mexerEAndar })
  // Depende do caso ativo para o temporizador se armar de novo a cada um.
  const avancar = useCallback(
    () =>
      setEstado({
        anterior: estado.ativo,
        ativo: modulo(estado.ativo + 1, total),
        sentido: 1,
      }),
    [estado.ativo, total],
  )
  useAvancar({ avancar, intervalo: passagem.passar })

  const escolher = (indice: number) => {
    const passos = modulo(indice - estado.ativo, total)
    mexerEAndar(passos > total / 2 ? passos - total : passos)
  }
  const mock: Mock = {
    anterior: estado.anterior,
    ativo: estado.ativo,
    clicar: (indice) =>
      indice === estado.ativo ? setDetalhe(true) : escolher(indice),
    sentido: estado.sentido < 0 ? -1 : 1,
  }
  useTeclado({ alvoRef: passagem.alvoRef, andar: mexerEAndar })

  return {
    alvoRef: passagem.alvoRef,
    detalhe,
    escolher,
    mock,
    pausa: passagem.pausa,
    setDetalhe,
  }
}

type Props = ComponentProps<typeof GaleriaCasos>

function GaleriaMock({ nome, props }: { nome: NomeVista; props: Props }) {
  const { cabecalho, casos, rotulos, todos } = props
  const { alvoRef, detalhe, escolher, mock, pausa, setDetalhe } = useMock(
    casos.length,
  )
  const Vista = VISTAS[nome]
  const caso = casos[mock.ativo]

  return (
    <div ref={alvoRef} {...pausa} className="relative">
      <div className="mx-auto mb-12 flex max-w-7xl items-end justify-between gap-6 px-4 lg:px-8">
        {cabecalho}
        {todos}
      </div>
      <Vista casos={casos} m={mock} rotuloLer={rotulos.ler} />
      {caso ? (
        <div className="mt-10 flex justify-center lg:mt-12">
          <Setas ativo={mock.ativo} escolher={escolher} rotulos={rotulos} />
          <p aria-live="polite" className="sr-only">
            {caso.titulo}: {caso.resumo}
          </p>
          <Detalhe
            caso={caso}
            estado={{
              aberto: detalhe,
              numero: `${doisDigitos(mock.ativo + 1)} / ${doisDigitos(casos.length)}`,
              onFechar: () => setDetalhe(false),
              rotuloLer: rotulos.ler,
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

/** A galeria atual ou, pedida pelo endereço, uma das cinco para comparar. */
export function GaleriaEscolhida(props: Props) {
  const nome = useSyncExternalStore(semAviso, vistaDoEndereco, () => null)
  return nome ? (
    <GaleriaMock key={nome} nome={nome} props={props} />
  ) : (
    <GaleriaCasos {...props} />
  )
}
