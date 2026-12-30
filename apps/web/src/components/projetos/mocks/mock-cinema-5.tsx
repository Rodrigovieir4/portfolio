"use client"

import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import Image from "next/image"
import { type PointerEvent, useRef } from "react"

import { MidiaProjeto } from "@/components/projetos/midia-projeto"
import { Link } from "@/i18n/navigation"

import { FaixaStack, Historia, Secao, Topo } from "./mock-cinema"
import {
  type PropsMock,
  Casos,
  linkProjeto,
  Numero,
  Proximo,
  ROTULO,
  Surgir,
} from "./partes"

/*
 * Mock 5, "moldura", derivado do cinema (mock 1) na linha que o Rodrigo
 * pediu: "minimalismo, mas tudo bem trabalhado". Topo, faixa da stack,
 * história e casos são os do cinema, na mesma ordem e espaçamento. Mudam
 * quatro partes, para ele escolher ou misturar:
 * - mídia: o vídeo e as telas dentro de uma moldura de fio, com cantos de
 *   visor de câmera acesos em vinho e uma legenda em mono (slug e período);
 * - destaques: grade 2 × 2 com fios só por dentro e o número em Anton;
 * - números: livro-caixa, rótulo à esquerda, número à direita, fio entre
 *   as linhas;
 * - próximo: a capa do projeto segue o mouse, com mola e um giro leve.
 */

const ENTRADA = { duration: 1.2, ease: [0.16, 1, 0.3, 1] } as const

/** Onde fica cada canto do visor e de que lado ele entra. */
const CANTOS = [
  { lado: [-1, -1], lugar: "-top-px -left-px", traco: "top-0 left-0" },
  { lado: [1, -1], lugar: "-top-px -right-px", traco: "top-0 right-0" },
  { lado: [-1, 1], lugar: "-bottom-px -left-px", traco: "bottom-0 left-0" },
  { lado: [1, 1], lugar: "-right-px -bottom-px", traco: "right-0 bottom-0" },
] as const

/** Um canto em L de laser; entra de fora para dentro, como foco travando. */
function Canto({ canto }: { canto: (typeof CANTOS)[number] }) {
  const parado = useReducedMotion()
  const [x, y] = canto.lado
  return (
    <motion.span
      aria-hidden
      initial={parado ? false : { opacity: 0, x: x * 10, y: y * 10 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ margin: "-10% 0px", once: true }}
      transition={{ ...ENTRADA, delay: 0.35 }}
      className={`pointer-events-none absolute size-4 md:size-5 ${canto.lugar}`}
    >
      <span
        className={`absolute h-px w-full bg-vinho-claro luz-vinho-fraca ${canto.traco}`}
      />
      <span
        className={`absolute h-full w-px bg-vinho-claro luz-vinho-fraca ${canto.traco}`}
      />
    </motion.span>
  )
}

/** A legenda do visor: o slug do projeto e o período, em mono. */
function Legenda({ projeto }: Pick<PropsMock, "projeto">) {
  return (
    <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-3 font-mono text-xs tracking-widest text-muted-foreground uppercase md:pb-5">
      <span>
        <span className="text-vinho-claro">❯</span> {projeto.slug}
      </span>
      <span className="flex items-center gap-2">
        {projeto.aoVivo ? (
          <span className="size-1.5 animate-pulse rounded-full bg-vinho-claro" />
        ) : null}
        {projeto.periodo}
      </span>
    </figcaption>
  )
}

/** O vídeo e as telas numa moldura de fio, com os cantos de visor. */
export function Moldura({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <figure className="relative border border-border p-3 md:p-5">
      <Legenda projeto={projeto} />
      {/* A mídia traz uma margem em cima; a legenda já dá o respiro. */}
      <div className="*:mt-0">
        <MidiaProjeto
          capa={projeto.capa}
          fotos={projeto.fotos}
          idioma={idioma}
          nome={projeto.nome}
          rotulos={rotulos.midia}
          video={projeto.video}
        />
      </div>
      {CANTOS.map((canto) => (
        <Canto key={canto.lugar} canto={canto} />
      ))}
    </figure>
  )
}

/**
 * Os destaques numa grade 2 × 2 (uma coluna no celular), com fios só por
 * dentro. Com 3 ou 5, o último ocupa a linha inteira.
 */
export function DestaquesGrade({
  projeto,
  rotulos,
}: Omit<PropsMock, "idioma">) {
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.destaques}</h2>}>
      <ol className="grid md:grid-cols-2">
        {projeto.destaques.map((item, i) => (
          <li
            key={item}
            className="flex flex-col gap-5 border-t border-border py-8 first:border-t-0 first:pt-0 last:pb-0 md:odd:border-r md:odd:pr-10 md:last:odd:col-span-2 md:last:odd:border-r-0 md:even:pl-10 md:nth-2:border-t-0 md:nth-2:pt-0 md:nth-last-2:odd:pb-0"
          >
            <span className="font-numeros text-5xl leading-none text-vinho-claro md:text-6xl">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="max-w-xl text-lg leading-snug text-pretty">
              {item}
            </span>
          </li>
        ))}
      </ol>
    </Secao>
  )
}

/** Os números como livro-caixa: rótulo à esquerda, número à direita. */
export function NumerosLivro({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  if (projeto.metricas.length === 0) return null
  return (
    <Secao lado={<h2 className={ROTULO}>{rotulos.numeros}</h2>}>
      <dl className="flex flex-col">
        {projeto.metricas.map((m, i) => (
          <Surgir
            key={m.rotulo}
            atraso={i * 0.08}
            className="flex items-baseline justify-between gap-8 border-t border-border py-6 first:border-t-0 first:pt-0 last:pb-0"
          >
            <dt className="font-mono text-xs text-muted-foreground">
              {m.rotulo}
            </dt>
            <dd className="font-numeros text-6xl leading-none md:text-8xl">
              <Numero valor={m.valor} />
            </dd>
          </Surgir>
        ))}
      </dl>
    </Secao>
  )
}

const MOLA = { damping: 22, mass: 0.6, stiffness: 180 }

/**
 * A capa que segue o mouse dentro do link: posição com mola e um giro
 * leve pela velocidade. O transform vai direto no elemento (a regra do
 * projeto proíbe o atributo style). Sem movimento, ou no foco pelo
 * teclado, a capa aparece parada ao lado da seta.
 */
function useSeguir() {
  const parado = useReducedMotion()
  const capa = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, MOLA)
  const y = useSpring(0, MOLA)
  const inclinar = useTransform(useVelocity(x), [-2000, 2000], [-8, 8])
  const giro = useSpring(inclinar, MOLA)
  const transform = useMotionTemplate`translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${giro}deg)`
  useMotionValueEvent(transform, "change", (valor) => {
    if (capa.current) capa.current.style.transform = valor
  })
  const parar = (el: HTMLElement) => {
    // Antes da seta, no meio do que fica abaixo do fio (o pt-10 do link).
    x.jump(el.clientWidth - 280)
    y.jump((el.clientHeight + 40) / 2)
  }
  const mover = (e: PointerEvent<HTMLElement>, pular: boolean) => {
    if (e.pointerType !== "mouse") return
    if (parado) return parar(e.currentTarget)
    const caixa = e.currentTarget.getBoundingClientRect()
    const alvo = pular ? "jump" : "set"
    x[alvo](e.clientX - caixa.left)
    y[alvo](e.clientY - caixa.top)
  }
  return { capa, mover, parar }
}

/** O próximo projeto (ou o anterior), com a capa dele seguindo o mouse. */
export function ProximoCapa({ projeto, rotulos }: Omit<PropsMock, "idioma">) {
  const { capa, mover, parar } = useSeguir()
  const { anterior, proximo } = projeto.vizinhos
  const alvo = proximo ?? anterior
  if (!alvo?.capa) return <Proximo projeto={projeto} rotulos={rotulos} />
  return (
    <Link
      href={linkProjeto(alvo.slug)}
      onPointerEnter={(e) => mover(e, true)}
      onPointerMove={(e) => mover(e, false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) parar(e.currentTarget)
      }}
      className="group relative flex flex-col gap-2 border-t border-border pt-10"
    >
      <span
        ref={capa}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 aspect-video w-48 scale-75 overflow-hidden rounded-xl opacity-0 shadow-2xl ring-1 shadow-background ring-foreground/10 transition-[opacity,scale] duration-500 ease-out-expo group-focus-visible:scale-100 group-focus-visible:opacity-100 md:w-64 pointer-fine:group-hover:scale-100 pointer-fine:group-hover:opacity-100"
      >
        <Image
          src={alvo.capa}
          alt=""
          fill
          sizes="256px"
          className="object-cover"
        />
      </span>
      <span className={`relative ${ROTULO}`}>
        {proximo ? rotulos.proximo : rotulos.anterior}
      </span>
      <span className="relative flex items-baseline justify-between gap-6 text-5xl font-semibold tracking-tight transition-colors group-hover:text-vinho-claro md:text-8xl">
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

export function MockCinema5({ idioma, projeto, rotulos }: PropsMock) {
  return (
    <div className="flex flex-col gap-24 md:gap-32">
      <Topo projeto={projeto} rotulos={rotulos} />
      <div className="flex flex-col gap-10">
        <Surgir>
          <Moldura idioma={idioma} projeto={projeto} rotulos={rotulos} />
        </Surgir>
        <FaixaStack stack={projeto.stack} />
      </div>
      <Historia projeto={projeto} rotulos={rotulos} />
      <DestaquesGrade projeto={projeto} rotulos={rotulos} />
      <NumerosLivro projeto={projeto} rotulos={rotulos} />
      <Casos discreto projeto={projeto} rotulos={rotulos} />
      <ProximoCapa projeto={projeto} rotulos={rotulos} />
    </div>
  )
}
