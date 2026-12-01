/* eslint-disable better-tailwindcss/no-restricted-classes,
   no-restricted-syntax,
   max-lines-per-function -- prévia temporária dos estilos de /projetos
   (01/12); o escolhido entra limpo e o resto sai */
import Image from "next/image"

import { Link } from "@/i18n/navigation"

import { type PropsEstilo, hrefProjeto, n2 } from "./tipos"

const CONTEINER = "mx-auto max-w-7xl px-4 pt-32 pb-24 lg:px-8 lg:pt-40"

/* 2. Pilha: cartões largos presos no topo, um empilhando sobre o outro ao
   rolar; cada um com a foto grande e a ficha ao lado. */
export function Pilha({ cabecalho, projetos }: PropsEstilo) {
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <ol className="mt-16">
        {projetos.map((p, i) => (
          <li
            key={p.slug}
            className="sticky mb-8"
            style={{ top: `${6 + i * 1.5}rem` }}
          >
            <Link
              href={hrefProjeto(p.slug)}
              className="group grid overflow-hidden rounded-2xl border border-border bg-card shadow-lift md:grid-cols-5"
            >
              <span className="relative aspect-video md:col-span-3 md:aspect-auto md:min-h-[28rem]">
                <Image
                  src={p.fotos[0]!}
                  alt=""
                  fill
                  sizes="60vw"
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </span>
              <span className="flex flex-col gap-5 p-8 md:col-span-2">
                <span className="font-mono text-xs text-vinho-claro">
                  {n2(i)} · {p.engajamento}
                </span>
                <span className="text-4xl font-semibold tracking-tight">
                  {p.nome}
                </span>
                <span className="text-pretty text-muted-foreground">
                  {p.resumo}
                </span>
                <span className="mt-auto grid grid-cols-2 gap-4 border-t border-border pt-5">
                  {p.metricas.slice(0, 2).map((m) => (
                    <span key={m.rotulo}>
                      <span className="block font-numeros text-4xl">
                        {m.valor}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {m.rotulo}
                      </span>
                    </span>
                  ))}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* 3. Acordeão: linhas finas que abrem no hover ou no foco, mostrando a faixa
   de capturas do projeto e os números. */
export function Acordeao({ cabecalho, projetos }: PropsEstilo) {
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <ol className="mt-16 border-t border-border">
        {projetos.map((p, i) => (
          <li key={p.slug} className="group border-b border-border">
            <Link
              href={hrefProjeto(p.slug)}
              className="block py-6 outline-none focus-visible:bg-card"
            >
              <span className="flex items-baseline gap-6">
                <span className="font-mono text-sm text-vinho-claro">
                  {n2(i)}
                </span>
                <span className="text-4xl font-semibold tracking-tight transition-colors group-hover:text-vinho-claro md:text-6xl">
                  {p.nome}
                </span>
                <span className="ml-auto hidden font-mono text-xs text-muted-foreground md:block">
                  {p.stack.slice(0, 3).join(" · ")}
                </span>
              </span>
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out-expo group-focus-within:grid-rows-[1fr] group-hover:grid-rows-[1fr]">
                <span className="overflow-hidden">
                  <span className="grid gap-4 pt-6 md:grid-cols-4">
                    {p.fotos.slice(0, 3).map((f) => (
                      <span
                        key={f}
                        className="relative aspect-video overflow-hidden rounded-xl border border-border"
                      >
                        <Image
                          src={f}
                          alt=""
                          fill
                          sizes="25vw"
                          className="object-cover object-top"
                        />
                      </span>
                    ))}
                    <span className="flex flex-col justify-between gap-3">
                      <span className="text-sm text-pretty text-muted-foreground">
                        {p.resumo}
                      </span>
                      <span className="font-mono text-xs">
                        {p.casos} casos · {p.status} →
                      </span>
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* 4. Terminal: a página é uma sessão de terminal; cada projeto sai de um
   `cat`, com a captura aberta numa janelinha de prévia. */
export function Terminal({ cabecalho, projetos }: PropsEstilo) {
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <div className="mt-16 overflow-hidden rounded-2xl border border-border bg-card font-mono text-sm shadow-lift">
        <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-xs text-muted-foreground">
          <span className="size-2.5 rounded-full bg-vinho-claro" />
          <span className="size-2.5 rounded-full bg-muted" />
          <span className="size-2.5 rounded-full bg-muted" />
          <span className="ml-3">rodrigo@portfolio: ~/projetos</span>
        </div>
        <div className="space-y-12 p-6 md:p-10">
          <p>
            <span className="text-vinho-claro">❯</span> ls --sort=destaque
            <span className="mt-2 block text-muted-foreground">
              {projetos.map((p) => `${p.slug}/`).join("   ")}
            </span>
          </p>
          {projetos.map((p) => (
            <Link
              key={p.slug}
              href={hrefProjeto(p.slug)}
              className="group grid gap-6 md:grid-cols-2"
            >
              <span>
                <span className="block">
                  <span className="text-vinho-claro">❯</span> cat {p.slug}
                  /README.md
                </span>
                <span className="mt-4 block font-sans text-3xl font-semibold tracking-tight group-hover:text-vinho-claro">
                  # {p.nome}
                </span>
                <span className="mt-3 block font-sans text-pretty text-muted-foreground">
                  {p.resumo}
                </span>
                <span className="mt-4 block text-xs text-muted-foreground">
                  stack: [{p.stack.slice(0, 4).join(", ")}]
                  <br />
                  status: {p.status} · ano: {p.ano} · casos: {p.casos}
                </span>
              </span>
              <span className="overflow-hidden rounded-xl border border-border">
                <span className="block border-b border-border px-3 py-1.5 text-xs text-muted-foreground">
                  open {p.slug}/preview.webp
                </span>
                <span className="relative block aspect-video">
                  <Image
                    src={p.fotos[0]!}
                    alt=""
                    fill
                    sizes="45vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                </span>
              </span>
            </Link>
          ))}
          <p>
            <span className="text-vinho-claro">❯</span>{" "}
            <span className="inline-block h-4 w-2 translate-y-0.5 cursor-terminal bg-vinho-claro" />
          </p>
        </div>
      </div>
    </div>
  )
}

/* 8. Tabela: ficha comparativa, com miniatura, papel, stack, mercados,
   número principal e casos; a linha acende no hover. */
export function Tabela({ cabecalho, projetos }: PropsEstilo) {
  return (
    <div className={CONTEINER}>
      {cabecalho}
      <div className="mt-16 overflow-x-auto rounded-2xl border border-border">
        <table className="w-full min-w-[56rem] text-left">
          <thead className="bg-card font-mono text-xs text-muted-foreground">
            <tr>
              {[
                "#",
                "projeto",
                "",
                "stack",
                "mercado",
                "destaque",
                "casos",
              ].map((c) => (
                <th key={c} className="px-4 py-3 font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {projetos.map((p, i) => (
              <tr
                key={p.slug}
                className="group border-t border-border transition-colors hover:bg-card"
              >
                <td className="px-4 py-5 font-mono text-sm text-vinho-claro">
                  {n2(i)}
                </td>
                <td className="px-4 py-5">
                  <Link
                    href={hrefProjeto(p.slug)}
                    className="text-2xl font-semibold tracking-tight group-hover:text-vinho-claro"
                  >
                    {p.nome}
                  </Link>
                  <span className="block font-mono text-xs text-muted-foreground">
                    {p.engajamento} · {p.status}
                  </span>
                </td>
                <td className="px-4 py-5">
                  <span className="relative block h-16 w-28 overflow-hidden rounded-lg border border-border transition-[width,height] duration-500 group-hover:h-28 group-hover:w-48">
                    <Image
                      src={p.fotos[0]!}
                      alt=""
                      fill
                      sizes="12rem"
                      className="object-cover object-top"
                    />
                  </span>
                </td>
                <td className="px-4 py-5 font-mono text-xs text-muted-foreground">
                  {p.stack.slice(0, 4).join(" · ")}
                </td>
                <td className="px-4 py-5 font-mono text-xs">
                  {p.mercados.join(" ")}
                </td>
                <td className="px-4 py-5">
                  {p.metricas[0] ? (
                    <>
                      <span className="block font-numeros text-3xl">
                        {p.metricas[0].valor}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {p.metricas[0].rotulo}
                      </span>
                    </>
                  ) : null}
                </td>
                <td className="px-4 py-5 font-numeros text-3xl text-vinho-claro">
                  {p.casos}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
