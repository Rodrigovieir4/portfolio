"use client"

import { Globe } from "lucide-react"
import { motion } from "motion/react"
import {
  type FocusEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import { createPortal } from "react-dom"

import { cn } from "@/lib/utils"

import { decodificar } from "./embaralhar"

/*
 * Os 5 mocks da troca de idioma do cabeçalho (30/12). Pedido do Rodrigo:
 * "uma animação melhor e mais bonita, no estilo do site". Todos mantêm o
 * combinado: o idioma atual parado, os outros abrindo à esquerda e o globo
 * sempre na ponta esquerda. Com `?idioma` na URL aparece um painel embaixo
 * para trocar; sem o parâmetro, fica o atual. Sai quando ele escolher.
 */

export interface PropsIdiomas {
  atual: string
  outros: { locale: string; url: string }[]
  rotulo: string
}

const EXPO = [0.16, 1, 0.3, 1] as const
const GRUPO = "flex items-center font-mono text-xs uppercase"
// Folga para o anel de foco (2px a 3px de distância) e o desfoque não serem
// cortados pela faixa que esconde os idiomas; a margem negativa devolve o
// espaço, então nada se mexe.
const FOLGA = "-m-1.5 p-1.5"

/** Aberto com o mouse em cima ou o foco do teclado dentro. */
function useAberto() {
  const [aberto, setAberto] = useState(false)
  return {
    aberto,
    eventos: {
      onBlur: (e: FocusEvent<HTMLDivElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setAberto(false)
      },
      onFocus: () => setAberto(true),
      onPointerEnter: () => setAberto(true),
      onPointerLeave: () => setAberto(false),
    },
  }
}

/** Quanto esperar: quem fica mais perto do atual chega primeiro. */
const ordem = (total: number, i: number) => total - 1 - i

/** 1. Cascata: chegam da direita, saindo do desfoque, um atrás do outro. */
function IdiomaCascata({ atual, outros, rotulo }: PropsIdiomas) {
  const { aberto, eventos } = useAberto()
  return (
    <div role="group" aria-label={rotulo} {...eventos} className={GRUPO}>
      <motion.span
        animate={{ rotate: aberto ? 180 : 0 }}
        transition={{ duration: 0.9, ease: EXPO }}
        className="mr-1.5 text-muted-foreground"
      >
        <Globe className="size-3.5" />
      </motion.span>
      <motion.div
        initial={false}
        animate={{ width: aberto ? "auto" : 0 }}
        // Fechando, os idiomas somem antes de a faixa recolher: sem letra
        // cortada pela metade.
        transition={{ delay: aberto ? 0 : 0.08, duration: 0.55, ease: EXPO }}
        className={cn(FOLGA, "flex overflow-hidden")}
      >
        {outros.map(({ locale, url }, i) => (
          <motion.a
            key={locale}
            href={url}
            hrefLang={locale}
            initial={false}
            animate={
              aberto
                ? { filter: "blur(0px)", opacity: 1, x: 0 }
                : { filter: "blur(4px)", opacity: 0, x: 12 }
            }
            transition={
              aberto
                ? {
                    damping: 28,
                    delay: ordem(outros.length, i) * 0.07,
                    stiffness: 380,
                    type: "spring",
                  }
                : { duration: 0.2, ease: EXPO }
            }
            className="mr-3 text-muted-foreground transition-colors hover:text-vinho-claro"
          >
            {locale}
          </motion.a>
        ))}
      </motion.div>
      <span className="text-foreground">{atual}</span>
    </div>
  )
}

/** 2. Vidro: a pílula de vidro do Jogar abre e uma bolinha vinho segue. */
function IdiomaVidro({ atual, outros, rotulo }: PropsIdiomas) {
  const { aberto, eventos } = useAberto()
  const [sobre, setSobre] = useState<null | string>(null)
  // Aberta, a faixa deixa de cortar: a bolinha desliza do atual sem corte.
  const [solta, setSolta] = useState(false)
  const marcado = aberto && sobre ? sobre : atual
  return (
    <div
      role="group"
      aria-label={rotulo}
      {...eventos}
      onPointerEnter={() => {
        eventos.onPointerEnter()
        setSobre(null)
      }}
      className={cn(GRUPO, "relative rounded-full px-1.5 py-1")}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 jogar-vidro rounded-full transition-[opacity,scale] duration-500 ease-out-expo",
          aberto ? "scale-100 opacity-100" : "scale-90 opacity-0",
        )}
      />
      <Globe className="relative mr-1 ml-1 size-3.5 text-muted-foreground" />
      <motion.div
        initial={false}
        animate={{ width: aberto ? "auto" : 0 }}
        transition={{ duration: 0.5, ease: EXPO }}
        onAnimationStart={() => setSolta(false)}
        onAnimationComplete={() => setSolta(aberto)}
        className={cn(
          FOLGA,
          "flex",
          aberto && solta ? "overflow-visible" : "overflow-hidden",
        )}
      >
        {outros.map(({ locale, url }) => (
          <a
            key={locale}
            href={url}
            hrefLang={locale}
            onPointerEnter={() => setSobre(locale)}
            onFocus={() => setSobre(locale)}
            className="relative px-2 py-0.5 text-muted-foreground transition-colors hover:text-foreground"
          >
            {marcado === locale ? <Marcador aceso={aberto} /> : null}
            <span className="relative">{locale}</span>
          </a>
        ))}
      </motion.div>
      <span
        onPointerEnter={() => setSobre(null)}
        className="relative px-2 py-0.5 text-foreground"
      >
        {marcado === atual ? <Marcador aceso={aberto} /> : null}
        <span className="relative">{atual}</span>
      </span>
    </div>
  )
}

/** A bolinha vinho que desliza para o idioma sob o mouse; fechado, some. */
function Marcador({ aceso }: { aceso: boolean }) {
  return (
    <motion.span
      layoutId="idioma-marcador"
      initial={false}
      animate={{ opacity: aceso ? 1 : 0 }}
      transition={{
        damping: 30,
        opacity: { duration: 0.3, ease: EXPO },
        stiffness: 420,
        type: "spring",
      }}
      className="absolute inset-0 rounded-full bg-vinho"
    />
  )
}

/** Ao abrir, cada idioma troca de letra até assentar; ao fechar, volta. */
function useDecodificar(aberto: boolean, chave: string) {
  const textos = useRef<(HTMLSpanElement | null)[]>([])
  useEffect(() => {
    if (!aberto || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return
    const finais = chave.split(",")
    const escrever = (i: number, texto: string) => {
      const alvo = textos.current[i]
      if (alvo) alvo.textContent = texto
    }
    // Mais rápido que no Jogar: aqui o idioma precisa ficar legível logo.
    const efeitos = finais.map((final, i) =>
      decodificar({
        atraso: ordem(finais.length, i) * 0.1,
        escrever: (parcial) => escrever(i, parcial),
        final,
      }).timeScale(1.5),
    )
    return () => {
      for (const efeito of efeitos) efeito.kill()
      finais.forEach((final, i) => escrever(i, final))
    }
  }, [aberto, chave])
  return textos
}

/** 3. Decodifica: abrem trocando de letra, como o Jogar; o globo gira. */
function IdiomaDecodifica({ atual, outros, rotulo }: PropsIdiomas) {
  const { aberto, eventos } = useAberto()
  const textos = useDecodificar(aberto, outros.map((o) => o.locale).join())
  return (
    <div
      role="group"
      aria-label={rotulo}
      {...eventos}
      className={cn(GRUPO, "relative")}
    >
      <motion.span
        animate={{ rotate: aberto ? 360 : 0 }}
        transition={{ duration: 1, ease: EXPO }}
        className="mr-1.5 text-muted-foreground"
      >
        <Globe className="size-3.5" />
      </motion.span>
      {outros.map(({ locale, url }, i) => (
        <a
          key={locale}
          href={url}
          hrefLang={locale}
          className={cn(
            "overflow-hidden text-muted-foreground transition-[max-width,margin,opacity,color] duration-500 ease-out-expo hover:text-vinho-claro",
            aberto ? "mr-3 max-w-8 opacity-100" : "max-w-0 opacity-0",
          )}
        >
          <span
            ref={(no) => {
              textos.current[i] = no
            }}
          >
            {locale}
          </span>
        </a>
      ))}
      <span className="text-foreground">{atual}</span>
      <Cursor aberto={aberto} className="h-3 w-px" />
    </div>
  )
}

const ATRASOS = ["delay-0", "delay-100", "delay-200"]

/** 4. Laser: o traço vinho sob o atual corre até o globo e eles sobem. */
function IdiomaLaser({ atual, outros, rotulo }: PropsIdiomas) {
  const { aberto, eventos } = useAberto()
  return (
    <div
      role="group"
      aria-label={rotulo}
      {...eventos}
      className={cn(GRUPO, "relative py-1.5")}
    >
      <Globe className="mr-1.5 size-3.5 text-muted-foreground" />
      {/* Com a folga, a faixa corta rente ao traço: os idiomas nascem dele. */}
      <div
        className={cn(
          FOLGA,
          "flex overflow-hidden transition-[max-width] duration-500 ease-out-expo",
          aberto ? "max-w-24" : "max-w-0",
        )}
      >
        {outros.map(({ locale, url }, i) => (
          <a
            key={locale}
            href={url}
            hrefLang={locale}
            className={cn(
              "mr-3 text-muted-foreground transition-[translate,opacity,color] duration-500 ease-out-expo hover:text-vinho-claro",
              aberto
                ? cn(
                    "translate-y-0 opacity-100",
                    ATRASOS[ordem(outros.length, i) + 1],
                  )
                : "translate-y-3 opacity-0",
            )}
          >
            {locale}
          </a>
        ))}
      </div>
      <span className="text-foreground">{atual}</span>
      <span
        aria-hidden
        className={cn(
          "absolute right-0 bottom-0 h-px bg-vinho-claro transition-[width,box-shadow] duration-700 ease-out-expo",
          aberto ? "w-full luz-vinho" : "w-3.5 luz-vinho-fraca",
        )}
      />
    </div>
  )
}

/** 5. Terminal: os outros se digitam da direita, separados por barras. */
function IdiomaTerminal({ atual, outros, rotulo }: PropsIdiomas) {
  const { aberto, eventos } = useAberto()
  return (
    <div
      role="group"
      aria-label={rotulo}
      {...eventos}
      className={cn(GRUPO, "relative")}
    >
      <Globe className="mr-1.5 size-3.5 text-muted-foreground" />
      {/* Colado à direita, cada degrau é um caractere (1ch na fonte mono):
          "EN / ES / " tem 10, que surgem um a um a partir do atual. O 1ch
          a mais dá lugar ao anel de foco. */}
      <div
        className={cn(
          "-my-1.5 flex justify-end overflow-hidden py-1.5 transition-[width] duration-300 [transition-timing-function:steps(11)]",
          aberto ? "w-[11ch]" : "w-0",
        )}
      >
        {outros.map(({ locale, url }) => (
          <span key={locale} className="flex shrink-0">
            <a
              href={url}
              hrefLang={locale}
              className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline hover:decoration-vinho-claro"
            >
              {locale}
            </a>
            <span aria-hidden className="whitespace-pre text-vinho-claro">
              {" / "}
            </span>
          </span>
        ))}
      </div>
      <span className="text-foreground">{atual}</span>
      <Cursor aberto={aberto} className="h-3.5 w-1.5" />
    </div>
  )
}

/**
 * Cursor vinho depois do atual, fora do fluxo para o fechado não guardar
 * espaço. Pisca como o da marca: quatro vezes e fica aceso.
 */
function Cursor({ aberto, className }: { aberto: boolean; className: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute left-full ml-1 bg-vinho-claro transition-opacity",
        className,
        aberto ? "cursor-terminal opacity-100" : "opacity-0",
      )}
    />
  )
}

export const VARIANTES = [
  IdiomaCascata,
  IdiomaVidro,
  IdiomaDecodifica,
  IdiomaLaser,
  IdiomaTerminal,
]

const TROCA = "idioma:mock"
const NOMES = ["atual", "cascata", "vidro", "decodifica", "laser", "terminal"]

function assinar(avisar: () => void) {
  addEventListener(TROCA, avisar)
  addEventListener("popstate", avisar)
  return () => {
    removeEventListener(TROCA, avisar)
    removeEventListener("popstate", avisar)
  }
}

/** `null` sem `?idioma`; 0 (o atual) a 5 com ele. */
function lerMock() {
  const busca = new URLSearchParams(location.search)
  if (!busca.has("idioma")) return null
  const valor = Number(busca.get("idioma"))
  return Number.isInteger(valor) && valor >= 1 && valor <= VARIANTES.length
    ? valor
    : 0
}

export function useMockIdioma() {
  return useSyncExternalStore(assinar, lerMock, () => null)
}

function trocar(valor: number) {
  const url = new URL(location.href)
  url.searchParams.set("idioma", valor ? String(valor) : "")
  history.replaceState(history.state, "", url)
  dispatchEvent(new Event(TROCA))
}

/** O painel vai para o body: o desfoque do cabeçalho prenderia o `fixed`. */
export function PainelIdioma({ atual }: { atual: number }) {
  return createPortal(
    <div
      role="group"
      aria-label="mock"
      className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border bg-background/85 px-3 py-2 font-mono text-xs shadow-2xl backdrop-blur-md"
    >
      <span className="mr-1 text-muted-foreground">idioma</span>
      {NOMES.map((nome, i) => (
        <button
          key={nome}
          type="button"
          title={nome}
          aria-pressed={atual === i}
          onClick={() => trocar(i)}
          className={cn(
            "size-8 rounded-full transition-colors hover:bg-muted",
            atual === i && "bg-vinho text-foreground hover:bg-vinho",
          )}
        >
          {i || "–"}
        </button>
      ))}
    </div>,
    document.body,
  )
}
