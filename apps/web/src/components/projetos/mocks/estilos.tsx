/* eslint-disable better-tailwindcss/no-restricted-classes,
   no-restricted-syntax,
   max-lines-per-function -- prévia temporária dos estilos de /projetos
   (01/12); o escolhido entra com tokens e o resto sai */
import Image from "next/image"

import { Link } from "@/i18n/navigation"

import type { ProjetoMock } from "./tipos"

type Props = { projetos: ProjetoMock[] }

function href(slug: string) {
  return { params: { slug }, pathname: "/projetos/[slug]" as const }
}

const n2 = (i: number) => String(i + 1).padStart(2, "0")

/* 1. Editorial: papel creme, serifa grande, foto e texto alternando como
   numa revista. */
export function Editorial({ projetos }: Props) {
  return (
    <section className="bg-[#f2ede4] px-4 pt-36 pb-24 text-[#1d1a16] lg:px-12">
      <header className="flex items-end justify-between border-b border-[#1d1a16] pb-6">
        <h1 className="font-serif text-7xl italic md:text-9xl">Projetos</h1>
        <p className="font-mono text-xs uppercase">
          Edição 2026 · {projetos.length} obras
        </p>
      </header>
      {projetos.map((p, i) => (
        <Link
          key={p.slug}
          href={href(p.slug)}
          className="group grid gap-8 border-b border-[#1d1a16]/30 py-16 md:grid-cols-12 md:items-center"
        >
          <div
            className={`relative aspect-video overflow-hidden md:col-span-7 ${i % 2 ? "md:order-2" : ""}`}
          >
            <Image
              src={p.fotos[0]!}
              alt=""
              fill
              sizes="60vw"
              className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
            />
          </div>
          <div className="md:col-span-5">
            <p className="font-mono text-xs uppercase">
              Nº {n2(i)} — {p.engajamento}
            </p>
            <h2 className="mt-4 font-serif text-5xl leading-none md:text-7xl">
              {p.nome}
            </h2>
            <p className="mt-6 font-serif text-xl leading-relaxed first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:leading-none">
              {p.resumo}
            </p>
            <p className="mt-6 font-mono text-xs uppercase">
              {p.stack.join(" · ")}
            </p>
          </div>
        </Link>
      ))}
    </section>
  )
}

/* 2. Vitrine: cada projeto ocupa a tela inteira e os seguintes empilham por
   cima ao rolar (sticky), como cartazes. */
export function Vitrine({ projetos }: Props) {
  return (
    <section className="bg-black">
      {projetos.map((p, i) => (
        <Link
          key={p.slug}
          href={href(p.slug)}
          className="sticky top-0 flex h-screen items-end overflow-hidden rounded-t-[2.5rem] border-t border-white/10"
          style={{ zIndex: i + 1 }}
        >
          <Image
            src={p.fotos[0]!}
            alt=""
            fill
            sizes="100vw"
            className="object-cover object-top"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <span className="relative w-full px-6 pb-16 lg:px-16">
            <span className="font-mono text-sm text-white/60">
              {n2(i)} / {String(projetos.length).padStart(2, "0")}
            </span>
            <span className="mt-2 block text-6xl font-semibold tracking-tighter text-white md:text-[9rem] md:leading-none">
              {p.nome}
            </span>
            <span className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <span className="max-w-xl text-lg text-white/80">{p.resumo}</span>
              <span className="flex gap-8">
                {p.metricas.slice(0, 2).map((m) => (
                  <span key={m.rotulo}>
                    <span className="block font-numeros text-5xl text-white">
                      {m.valor}
                    </span>
                    <span className="font-mono text-[11px] text-white/60 uppercase">
                      {m.rotulo}
                    </span>
                  </span>
                ))}
              </span>
            </span>
          </span>
        </Link>
      ))}
    </section>
  )
}

/* 3. Janelas: uma área de trabalho; cada projeto é uma janela com barra de
   título, um pouco torta, sobre um papel de parede (eco do RodrigoOS). */
export function Janelas({ projetos }: Props) {
  return (
    <section className="min-h-screen bg-[radial-gradient(circle_at_20%_10%,#3b1d4a,transparent_50%),radial-gradient(circle_at_80%_80%,#0f3b47,transparent_50%),#0b0b12] px-4 pt-36 pb-24 lg:px-12">
      <p className="font-mono text-sm text-white/70">~/projetos $ ls -la</p>
      <div className="mt-10 grid gap-10 md:grid-cols-2 xl:grid-cols-3">
        {projetos.map((p, i) => (
          <Link
            key={p.slug}
            href={href(p.slug)}
            className="group overflow-hidden rounded-xl border border-white/15 bg-[#16161d]/90 shadow-2xl backdrop-blur transition-transform duration-300 hover:z-10 hover:scale-[1.03] hover:rotate-0"
            style={{
              rotate: `${[-1.5, 1, -0.5, 1.5, -1, 0.5, -1.2][i % 7]}deg`,
            }}
          >
            <span className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 truncate font-mono text-xs text-white/60">
                {p.slug}.app — {p.status}
              </span>
            </span>
            <span className="relative block aspect-video">
              <Image
                src={p.fotos[0]!}
                alt=""
                fill
                sizes="33vw"
                className="object-cover object-top"
              />
            </span>
            <span className="block p-5">
              <span className="text-2xl font-semibold text-white">
                {p.nome}
              </span>
              <span className="mt-2 line-clamp-2 block text-sm text-white/70">
                {p.resumo}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* 4. Bento: grade de tamanhos diferentes; o primeiro é o maior, números
   em destaque soltos entre as fotos. */
export function Bento({ projetos }: Props) {
  const tamanhos = [
    "md:col-span-4 md:row-span-2",
    "md:col-span-2 md:row-span-2",
    "md:col-span-2",
    "md:col-span-2",
    "md:col-span-2",
    "md:col-span-3",
    "md:col-span-3",
  ]
  return (
    <section className="bg-[#0e0e10] px-4 pt-36 pb-24 lg:px-12">
      <h1 className="text-6xl font-semibold tracking-tight text-white md:text-8xl">
        Projetos<span className="text-[#ff4d2e]">.</span>
      </h1>
      <div className="mt-12 grid auto-rows-[16rem] gap-4 md:grid-cols-6">
        {projetos.map((p, i) => (
          <Link
            key={p.slug}
            href={href(p.slug)}
            className={`group relative overflow-hidden rounded-3xl bg-[#1a1a1d] ${tamanhos[i % 7]}`}
          >
            <Image
              src={p.fotos[i % p.fotos.length]!}
              alt=""
              fill
              sizes="50vw"
              className="object-cover object-top opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
            <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] text-black uppercase">
              {p.status}
            </span>
            {p.metricas[0] ? (
              <span className="absolute top-4 right-4 text-right">
                <span className="block font-numeros text-4xl text-[#ff4d2e]">
                  {p.metricas[0].valor}
                </span>
              </span>
            ) : null}
            <span className="absolute right-5 bottom-5 left-5">
              <span className="block text-3xl font-semibold text-white">
                {p.nome}
              </span>
              <span className="mt-1 block font-mono text-xs text-white/60">
                {p.stack.slice(0, 3).join(" · ")}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* 6. Trilho: faixa horizontal de cartazes altos, que rola para o lado com
   encaixe; número gigante vazado atrás de cada um. */
export function Trilho({ projetos }: Props) {
  return (
    <section className="min-h-screen bg-[#1b1410] pt-36 pb-24 text-[#f3e6d6]">
      <div className="flex items-end justify-between px-4 lg:px-12">
        <h1 className="text-6xl font-semibold tracking-tight md:text-8xl">
          Projetos
        </h1>
        <p className="font-mono text-xs uppercase">arraste para o lado →</p>
      </div>
      <div className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-8 lg:px-12">
        {projetos.map((p, i) => (
          <Link
            key={p.slug}
            href={href(p.slug)}
            className="group relative h-[70vh] w-[80vw] shrink-0 snap-start overflow-hidden rounded-[2rem] md:w-[30rem]"
          >
            <Image
              src={p.fotos[0]!}
              alt=""
              fill
              sizes="30rem"
              className="object-cover object-top transition duration-700 group-hover:scale-110"
            />
            <span className="absolute inset-0 bg-gradient-to-b from-[#1b1410]/10 via-transparent to-[#1b1410]" />
            <span className="absolute -top-6 -left-2 font-numeros text-[12rem] leading-none text-transparent [-webkit-text-stroke:2px_#f3e6d6]">
              {n2(i)}
            </span>
            <span className="absolute right-6 bottom-6 left-6">
              <span className="block text-4xl font-semibold">{p.nome}</span>
              <span className="mt-2 line-clamp-3 block text-sm text-[#f3e6d6]/75">
                {p.resumo}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* 7. Folha de contato: tiras de filme com furos, três quadros por projeto
   e o escolhido circulado a lápis vermelho. */
export function Contato({ projetos }: Props) {
  return (
    <section className="bg-[#e9e6df] px-4 pt-36 pb-24 lg:px-12">
      <h1 className="font-mono text-4xl tracking-tight text-[#111] uppercase md:text-6xl">
        Folha de contato — projetos
      </h1>
      <div className="mt-12 space-y-10">
        {projetos.map((p, i) => (
          <Link
            key={p.slug}
            href={href(p.slug)}
            className="group block rotate-[-0.4deg] bg-[#111] px-4 py-6 shadow-xl odd:rotate-[0.4deg]"
          >
            <span className="flex justify-between font-mono text-[11px] text-[#e8b04a]">
              <span>KODAK 400TX · {n2(i)}A</span>
              <span>
                {p.nome.toUpperCase()} · {p.ano}
              </span>
            </span>
            <span className="my-2 block h-3 bg-[repeating-linear-gradient(90deg,#e9e6df_0_10px,transparent_10px_26px)] opacity-80" />
            <span className="grid grid-cols-3 gap-3">
              {p.fotos.slice(0, 3).map((f, k) => (
                <span key={f} className="relative aspect-[3/2] overflow-hidden">
                  <Image
                    src={f}
                    alt=""
                    fill
                    sizes="30vw"
                    className="object-cover object-top grayscale transition duration-500 group-hover:grayscale-0"
                  />
                  {k === 0 ? (
                    <span className="absolute inset-2 rounded-[50%] border-4 border-[#e0301e] opacity-90" />
                  ) : null}
                </span>
              ))}
            </span>
            <span className="my-2 block h-3 bg-[repeating-linear-gradient(90deg,#e9e6df_0_10px,transparent_10px_26px)] opacity-80" />
            <span className="block font-[cursive] text-xl text-[#e0301e]">
              {p.resumo}
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/* 8. Planta: papel azul de engenharia, grade branca, foto com cotas e uma
   legenda técnica (carimbo) com stack, ano, mercado e status. */
export function Planta({ projetos }: Props) {
  return (
    <section className="bg-[#0f3a6b] bg-[linear-gradient(#ffffff14_1px,transparent_1px),linear-gradient(90deg,#ffffff14_1px,transparent_1px)] bg-[size:32px_32px] px-4 pt-36 pb-24 text-white lg:px-12">
      <h1 className="font-mono text-5xl tracking-tight uppercase md:text-7xl">
        Projetos / Plantas
      </h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        {projetos.map((p, i) => (
          <Link
            key={p.slug}
            href={href(p.slug)}
            className="group border-2 border-white/80 p-4"
          >
            <span className="relative block aspect-video border border-dashed border-white/60">
              <Image
                src={p.fotos[0]!}
                alt=""
                fill
                sizes="50vw"
                className="object-cover object-top opacity-70 mix-blend-luminosity transition group-hover:opacity-100 group-hover:mix-blend-normal"
              />
              <span className="absolute -top-3 right-0 left-0 flex items-center gap-2 font-mono text-[10px]">
                <span className="h-px flex-1 bg-white" />
                1920 px
                <span className="h-px flex-1 bg-white" />
              </span>
            </span>
            <span className="mt-4 grid grid-cols-4 border border-white/80 font-mono text-[11px] uppercase">
              <span className="col-span-2 row-span-2 border-r border-white/80 p-3 text-2xl normal-case">
                {p.nome}
              </span>
              <span className="border-r border-b border-white/80 p-2">
                folha {n2(i)}
              </span>
              <span className="border-b border-white/80 p-2">{p.ano}</span>
              <span className="border-r border-white/80 p-2">
                {p.mercados.join(" ")}
              </span>
              <span className="p-2">{p.status}</span>
              <span className="col-span-4 border-t border-white/80 p-2">
                {p.stack.join(" · ")}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
