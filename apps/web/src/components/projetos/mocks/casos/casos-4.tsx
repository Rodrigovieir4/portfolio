"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { motion, useInView, useReducedMotion } from "motion/react"
import Image from "next/image"
import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

import { type CasoCartao } from "@/components/casos/cartao-caso"
import { maquinaLeve } from "@/components/inicio/capacidade"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

import { type PropsMock, Numero, ROTULO } from "../partes"

/*
 * Casos 4, "stories" (31/12): um quadro só, grande, com a tela do caso
 * preenchendo tudo e, em cima, um segmento fino por caso; o da vez enche em
 * vinho com a luz do laser e, cheio, passa ao próximo (6 s), só enquanto o
 * quadro está na tela. Embaixo, sobre o degradê escuro, a data, o título
 * (que abre o caso), uma linha do resumo e o primeiro número em Anton,
 * contando. Mouse ou foco no quadro pausa; clicar na metade esquerda ou
 * direita volta ou avança (as setas aparecem no hover), as setas do teclado
 * também, e cada segmento leva direto ao seu caso. A tela que casa com o
 * quadro o preenche (print em pé no celular, deitado no computador); a que
 * não casa fica inteira, por cima de uma cópia dela borrada: no computador,
 * o print em pé vira um celular à direita. Com vídeo, ele toca no lugar da
 * foto. Sem movimento, nada avança sozinho e o vídeo não toca.
 */

const DURACAO = 6000

const nadaMuda = () => () => {}

const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/**
 * A barra do segmento da vez enche em 6 s (Web Animations, que pausa e
 * retoma de onde parou); cheia, avança. Parada (sem movimento ou com um caso
 * só), não anima: o segmento fica cheio.
 */
function useBarra({
  barra,
  fixo,
  ir,
  rodando,
  vez,
}: {
  barra: RefObject<HTMLSpanElement | null>
  fixo: boolean
  ir: (passo: number) => void
  rodando: boolean
  vez: number
}) {
  const anim = useRef<Animation | null>(null)
  useEffect(() => {
    const el = barra.current
    if (!el || fixo) return
    const enche = el.animate([{ scale: "0 1" }, { scale: "1 1" }], {
      duration: DURACAO,
      fill: "forwards",
    })
    enche.pause()
    anim.current = enche
    return () => {
      enche.cancel()
      anim.current = null
    }
  }, [barra, fixo, vez])
  useEffect(() => {
    const enche = anim.current
    if (!enche) return
    enche.onfinish = () => ir(1)
    if (rodando) enche.play()
    else enche.pause()
  }, [ir, rodando, vez])
}

/** Mouse ou foco dentro pausa; as setas do teclado trocam de caso. */
function usePausa({
  ir,
  quadro,
  setPausa,
}: {
  ir: (passo: number) => void
  quadro: RefObject<HTMLDivElement | null>
  setPausa: Dispatch<SetStateAction<boolean>>
}) {
  useEffect(() => {
    const el = quadro.current
    if (!el) return
    const parar = () => setPausa(true)
    const seguir = () => setPausa(false)
    const sair = (e: FocusEvent) => {
      const dentro = e.relatedTarget instanceof Node
      if (!dentro || !el.contains(e.relatedTarget)) setPausa(false)
    }
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
      e.preventDefault()
      ir(e.key === "ArrowLeft" ? -1 : 1)
    }
    el.addEventListener("pointerenter", parar)
    el.addEventListener("pointerleave", seguir)
    el.addEventListener("focusin", parar)
    el.addEventListener("focusout", sair)
    el.addEventListener("keydown", tecla)
    return () => {
      el.removeEventListener("pointerenter", parar)
      el.removeEventListener("pointerleave", seguir)
      el.removeEventListener("focusin", parar)
      el.removeEventListener("focusout", sair)
      el.removeEventListener("keydown", tecla)
    }
  }, [ir, quadro, setPausa])
}

/** A vez, a pausa, a barra e se o quadro está à vista. */
function useStories(total: number) {
  const quadro = useRef<HTMLDivElement>(null)
  const barra = useRef<HTMLSpanElement>(null)
  const [vez, setVez] = useState(0)
  const [pausa, setPausa] = useState(false)
  const parado = useReducedMotion() ?? false
  const naTela = useInView(quadro, { amount: 0.5 })
  const ir = useCallback(
    (passo: number) => setVez((v) => (v + passo + total) % total),
    [total],
  )
  const fixo = parado || total < 2
  const rodando = naTela && !pausa && !fixo
  useBarra({ barra, fixo, ir, rodando, vez })
  usePausa({ ir, quadro, setPausa })
  return { barra, fixo, ir, naTela, parado, quadro, rodando, setVez, vez }
}

/** Onde a tela fica: em pé ou deitada, conforme o tamanho real dela. */
function geometria(emPe?: boolean) {
  if (emPe === undefined) return "inset-0"
  return emPe
    ? "inset-0 md:inset-auto md:top-8 md:right-8 md:h-[calc(100%-4rem)] md:rounded-2xl md:shadow-2xl md:ring-1 md:ring-foreground/10"
    : "inset-x-0 top-0 md:bottom-0"
}

/**
 * Mede a tela ao carregar: a moldura toma a proporção dela e `emPe` diz se
 * ela casa com o quadro. Também toca ou pausa o vídeo.
 */
function useMedida(tocar: boolean) {
  const moldura = useRef<HTMLSpanElement>(null)
  const filme = useRef<HTMLVideoElement>(null)
  const [emPe, setEmPe] = useState<boolean>()
  const medir = useCallback((largura: number, altura: number) => {
    if (moldura.current)
      moldura.current.style.aspectRatio = `${largura} / ${altura}`
    setEmPe(altura > largura)
  }, [])
  useEffect(() => {
    const el = filme.current
    if (!el) return
    if (el.readyState > 0) medir(el.videoWidth, el.videoHeight)
    // O navegador pode recusar o play (economia de dados): fica parado.
    if (tocar) el.play().catch(() => {})
    else el.pause()
  }, [medir, tocar])
  return { emPe, filme, medir, moldura }
}

/**
 * A cópia borrada, só onde a tela não casa com o quadro: em preto e branco,
 * sem contraste e com a cor do vinho por cima, vira uma névoa da marca.
 */
function Borrada({ emPe, foto }: { emPe?: boolean; foto?: string }) {
  if (!foto) return null
  return (
    <span
      className={cn(
        "absolute inset-0 isolate hidden",
        emPe === true && "md:block",
        emPe === false && "block md:hidden",
      )}
    >
      <Image
        src={foto}
        alt=""
        fill
        sizes="96px"
        className="scale-125 object-cover blur-2xl brightness-50 contrast-50 grayscale"
      />
      <span className="absolute inset-0 bg-vinho-claro mix-blend-color" />
    </span>
  )
}

/** A tela do caso: o vídeo, se houver e puder tocar; senão a foto. */
function Tela({
  ativa,
  caso,
  comVideo,
  tocar,
}: {
  ativa: boolean
  caso: CasoCartao
  comVideo: boolean
  tocar: boolean
}) {
  const { emPe, filme, medir, moldura } = useMedida(tocar)
  const video = comVideo ? caso.video : undefined
  return (
    <>
      <Borrada emPe={emPe} foto={caso.foto} />
      <span
        ref={moldura}
        className={cn("absolute overflow-hidden", geometria(emPe))}
      >
        {video ? (
          <video
            ref={filme}
            src={video}
            muted
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) =>
              medir(e.currentTarget.videoWidth, e.currentTarget.videoHeight)
            }
            className="size-full object-cover"
          />
        ) : null}
        {!video && caso.foto ? (
          <Image
            src={caso.foto}
            alt=""
            fill
            sizes="(min-width: 768px) 80rem, 100vw"
            onLoad={(e) =>
              medir(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)
            }
            className={cn(
              "object-cover object-top motion-safe:troca-foto",
              ativa && "motion-safe:scale-105",
            )}
          />
        ) : null}
      </span>
    </>
  )
}

/** As telas de todos os casos, uma por cima da outra; só a da vez aparece. */
function Telas({
  casos,
  comVideo,
  naTela,
  vez,
}: {
  casos: CasoCartao[]
  comVideo: boolean
  naTela: boolean
  vez: number
}) {
  return casos.map((caso, i) => (
    <div
      key={caso.slug}
      aria-hidden
      className={cn(
        "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
        i !== vez && "opacity-0",
      )}
    >
      <Tela
        ativa={i === vez}
        caso={caso}
        comVideo={comVideo}
        tocar={i === vez && naTela}
      />
    </div>
  ))
}

/** Um segmento por caso; o da vez enche (a barra é dele). */
function Segmentos({
  barra,
  casos,
  escolher,
  fixo,
  vez,
}: {
  barra: RefObject<HTMLSpanElement | null>
  casos: CasoCartao[]
  escolher: (vez: number) => void
  fixo: boolean
  vez: number
}) {
  return (
    <div className="absolute inset-x-0 top-0 z-20 flex gap-1.5 px-3 pt-2 md:px-6 md:pt-4">
      {casos.map((caso, i) => (
        <button
          key={caso.slug}
          type="button"
          aria-label={caso.titulo}
          aria-current={i === vez || undefined}
          onClick={() => escolher(i)}
          className="group/seg flex-1 py-2.5 outline-none"
        >
          <span className="relative block h-0.5 overflow-hidden rounded-full bg-foreground/25 transition-[height] duration-300 group-hover/seg:h-1 group-focus-visible/seg:h-1">
            <span
              ref={i === vez ? barra : undefined}
              className={cn(
                "absolute inset-0 origin-left rounded-full",
                i < vez ? "bg-foreground/85" : "bg-vinho-claro luz-vinho-fraca",
                (i > vez || (i === vez && !fixo)) && "scale-x-0",
              )}
            />
          </span>
        </button>
      ))}
    </div>
  )
}

/** As duas metades do quadro: voltar e avançar, com a seta no hover. */
function Lados({
  ir,
  rotulos,
}: Pick<PropsMock, "rotulos"> & { ir: (passo: number) => void }) {
  const lado =
    "group/lado absolute inset-y-0 z-10 flex w-1/2 items-center outline-none focus-visible:bg-void/25"
  const seta =
    "size-9 text-foreground opacity-0 drop-shadow-lg transition-opacity duration-300 group-hover/quadro:opacity-60 group-hover/lado:opacity-100 group-focus-visible/lado:opacity-100"
  return (
    <>
      <button
        type="button"
        aria-label={rotulos.midia.anterior}
        onClick={() => ir(-1)}
        className={cn(lado, "left-0 justify-start pl-3 md:pl-5")}
      >
        <ChevronLeft aria-hidden strokeWidth={1.25} className={seta} />
      </button>
      <button
        type="button"
        aria-label={rotulos.midia.proxima}
        onClick={() => ir(1)}
        className={cn(lado, "right-0 justify-end pr-3 md:pr-5")}
      >
        <ChevronRight aria-hidden strokeWidth={1.25} className={seta} />
      </button>
    </>
  )
}

/** Data, título (o link do caso), uma linha do resumo e o número. */
function Legenda({ caso, parado }: { caso: CasoCartao; parado: boolean }) {
  const numero = caso.metricas[0]
  const classeNumero = "font-numeros text-5xl leading-none md:text-7xl"
  return (
    <motion.div
      initial={parado ? false : { filter: "blur(6px)", opacity: 0, y: 16 }}
      animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-3 p-5 md:max-w-[62%] md:p-10"
    >
      <p className="font-mono text-xs text-foreground/75">
        <span className="text-vinho-claro">❯</span> {caso.data}
      </p>
      <h3 className="text-2xl font-semibold tracking-tight text-balance md:text-4xl lg:text-5xl">
        <Link
          href={linkCaso(caso.slug)}
          className="pointer-events-auto decoration-vinho-claro decoration-1 underline-offset-8 outline-none hover:underline focus-visible:underline"
        >
          {caso.titulo}
        </Link>
      </h3>
      <p className="line-clamp-1 text-sm text-foreground/75 md:text-base">
        {caso.resumo}
      </p>
      {numero ? (
        <p className="mt-2 flex items-end gap-3">
          {parado ? (
            <span className={classeNumero}>{numero.valor}</span>
          ) : (
            <Numero valor={numero.valor} className={classeNumero} />
          )}
          <span className="max-w-44 font-mono text-xs/tight text-foreground/70">
            {numero.rotulo}
          </span>
        </p>
      ) : null}
    </motion.div>
  )
}

/**
 * Um véu leve (os prints são claros, o site é escuro) e os degradês: em
 * cima, para os segmentos; embaixo e à esquerda, para a legenda.
 */
function Sombras() {
  const sombra = "pointer-events-none absolute z-10"
  return (
    <>
      <span aria-hidden className={cn(sombra, "inset-0 bg-void/15")} />
      <span
        aria-hidden
        className={cn(
          sombra,
          "inset-x-0 top-0 h-28 bg-linear-to-b from-void/85 to-transparent",
        )}
      />
      <span
        aria-hidden
        className={cn(
          sombra,
          "inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-void via-void/80 to-transparent",
        )}
      />
      <span
        aria-hidden
        className={cn(
          sombra,
          "inset-y-0 left-0 hidden w-2/3 bg-linear-to-r from-void/80 to-transparent md:block",
        )}
      />
    </>
  )
}

export function Casos4({ projeto, rotulos }: PropsMock) {
  const casos = projeto.casos
  const { barra, fixo, ir, naTela, parado, quadro, rodando, setVez, vez } =
    useStories(casos.length)
  const leve = useSyncExternalStore(nadaMuda, maquinaLeve, () => true)
  const caso = casos[vez]
  if (!caso) return null
  return (
    <section className="flex flex-col gap-8 border-t border-border pt-10">
      <h2 className={ROTULO}>{rotulos.casos}</h2>
      <div
        ref={quadro}
        className="group/quadro relative isolate aspect-4/5 overflow-hidden rounded-3xl bg-void ring-1 ring-border md:aspect-auto md:h-[min(72svh,42rem)]"
      >
        <Telas
          casos={casos}
          comVideo={!parado && !leve}
          naTela={naTela}
          vez={vez}
        />
        <Sombras />
        <Segmentos
          barra={barra}
          casos={casos}
          escolher={setVez}
          fixo={fixo}
          vez={vez}
        />
        {casos.length > 1 ? <Lados ir={ir} rotulos={rotulos} /> : null}
        {/* Rodando sozinho, o leitor de tela não fala a cada 6 s. */}
        <div
          aria-live={rodando ? "off" : "polite"}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
        >
          <Legenda key={caso.slug} caso={caso} parado={parado} />
        </div>
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-30 borda-laser rounded-3xl opacity-0 transition-opacity duration-500 group-focus-within/quadro:opacity-100 group-hover/quadro:opacity-100"
        />
      </div>
    </section>
  )
}
