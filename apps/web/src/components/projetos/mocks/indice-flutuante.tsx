"use client"
/* eslint-disable better-tailwindcss/no-restricted-classes,
   no-restricted-syntax,
   max-lines-per-function -- prévia temporária dos estilos de /projetos
   (01/12); o escolhido entra com tokens e o resto sai */

import Image from "next/image"
import { useState } from "react"

import { Link } from "@/i18n/navigation"

import type { ProjetoMock } from "./tipos"

/**
 * Estilo "indice": lista tipográfica em preto e branco; a foto do projeto
 * flutua presa ao ponteiro enquanto ele passa pela linha.
 */
export function IndiceFlutuante({ projetos }: { projetos: ProjetoMock[] }) {
  const [ativo, setAtivo] = useState<null | number>(null)
  const [ponto, setPonto] = useState({ x: 0, y: 0 })
  const foto = ativo === null ? null : projetos[ativo]?.fotos[0]

  return (
    <section
      className="relative min-h-screen bg-[#f4f4f0] px-4 pt-36 pb-24 text-[#0d0d0d] lg:px-12"
      onPointerMove={(e) => setPonto({ x: e.clientX, y: e.clientY })}
    >
      <p className="font-mono text-xs tracking-[0.3em] uppercase">
        Índice — {projetos.length} projetos
      </p>
      <ol className="mt-10 border-t-2 border-[#0d0d0d]">
        {projetos.map((p, i) => (
          <li
            key={p.slug}
            onPointerEnter={() => setAtivo(i)}
            onPointerLeave={() => setAtivo(null)}
          >
            <Link
              href={{ params: { slug: p.slug }, pathname: "/projetos/[slug]" }}
              className="grid grid-cols-12 items-baseline gap-4 border-b border-[#0d0d0d]/30 py-5 transition-[padding] duration-300 hover:pl-6"
            >
              <span className="col-span-1 font-mono text-sm">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="col-span-7 text-5xl font-black tracking-tighter uppercase md:text-8xl">
                {p.nome}
              </span>
              <span className="col-span-2 font-mono text-xs uppercase">
                {p.stack.slice(0, 2).join(" / ")}
              </span>
              <span className="col-span-2 text-right font-mono text-xs uppercase">
                {p.ano} · {p.status}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {foto ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-30 h-64 w-96 overflow-hidden shadow-2xl"
          style={{
            left: ponto.x + 24,
            top: ponto.y - 128,
            transform: `rotate(${((ativo ?? 0) % 2 ? 1 : -1) * 3}deg)`,
          }}
        >
          <Image
            src={foto}
            alt=""
            fill
            sizes="24rem"
            className="object-cover"
          />
        </div>
      ) : null}
    </section>
  )
}
