import { getTranslations } from "next-intl/server"
import {
  siBun,
  siCloudflare,
  siDocker,
  siExpo,
  siFirebase,
  siFlutter,
  siGit,
  siGithubactions,
  siGsap,
  siJavascript,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPostgresql,
  siPython,
  siReact,
  siShadcnui,
  siStripe,
  siSupabase,
  siTailwindcss,
  siThreedotjs,
  siTurborepo,
  siTypeorm,
  siTypescript,
  siVercel,
  siVitest,
} from "simple-icons"

import { type MarcaBusca, BuscaStack } from "./busca-stack"
import { Comando } from "./comando"
// O Simple Icons tirou a AWS (marca) e não tem o Playwright: vêm do Devicon.
import devicon from "./marcas-devicon.json"

type Marca = MarcaBusca

/*
 * Só o que ele domina (pedido do Rodrigo, 27/11): o que os dois currículos
 * dele listam como competência, mais o que ele confirmou ter usado (Bun,
 * Cloudflare, GitHub Actions, Stripe, Firebase, GSAP, Playwright e Vitest).
 * Ficam de fora dependências que outras pessoas instalaram (Redis, Zod,
 * Jest...). Em cima linguagens, servidor, dados e entrega; embaixo interface,
 * mobile e testes.
 */
const LINHAS: Marca[][] = [
  [
    {
      caixa: 24,
      chave: "typescript",
      nome: "TypeScript",
      path: siTypescript.path,
    },
    {
      caixa: 24,
      chave: "javascript",
      nome: "JavaScript",
      path: siJavascript.path,
    },
    { caixa: 24, chave: "node", nome: "Node.js", path: siNodedotjs.path },
    { caixa: 24, chave: "nestjs", nome: "NestJS", path: siNestjs.path },
    { caixa: 24, chave: "bun", nome: "Bun", path: siBun.path },
    { caixa: 24, chave: "java", nome: "Java", path: siOpenjdk.path },
    { caixa: 24, chave: "python", nome: "Python", path: siPython.path },
    {
      caixa: 24,
      chave: "postgresql",
      nome: "PostgreSQL",
      path: siPostgresql.path,
    },
    { caixa: 24, chave: "supabase", nome: "Supabase", path: siSupabase.path },
    { caixa: 24, chave: "typeorm", nome: "TypeORM", path: siTypeorm.path },
    { caixa: 24, chave: "stripe", nome: "Stripe", path: siStripe.path },
    { caixa: 24, chave: "firebase", nome: "Firebase", path: siFirebase.path },
    { caixa: 128, chave: "aws", nome: "AWS", path: devicon.aws },
    { caixa: 24, chave: "docker", nome: "Docker", path: siDocker.path },
    {
      caixa: 24,
      chave: "cloudflare",
      nome: "Cloudflare",
      path: siCloudflare.path,
    },
    { caixa: 24, chave: "vercel", nome: "Vercel", path: siVercel.path },
    {
      caixa: 24,
      chave: "github-actions",
      nome: "GitHub Actions",
      path: siGithubactions.path,
    },
  ],
  [
    { caixa: 24, chave: "react", nome: "React", path: siReact.path },
    { caixa: 24, chave: "next", nome: "Next.js", path: siNextdotjs.path },
    {
      caixa: 24,
      chave: "react-native",
      nome: "React Native",
      path: siReact.path,
    },
    { caixa: 24, chave: "expo", nome: "Expo", path: siExpo.path },
    { caixa: 24, chave: "flutter", nome: "Flutter", path: siFlutter.path },
    {
      caixa: 24,
      chave: "tailwind",
      nome: "Tailwind CSS",
      path: siTailwindcss.path,
    },
    { caixa: 24, chave: "shadcn", nome: "shadcn/ui", path: siShadcnui.path },
    { caixa: 24, chave: "three", nome: "Three.js", path: siThreedotjs.path },
    { caixa: 24, chave: "gsap", nome: "GSAP", path: siGsap.path },
    {
      caixa: 24,
      chave: "turborepo",
      nome: "Turborepo",
      path: siTurborepo.path,
    },
    {
      caixa: 128,
      chave: "playwright",
      nome: "Playwright",
      path: devicon.playwright,
    },
    { caixa: 24, chave: "vitest", nome: "Vitest", path: siVitest.path },
    { caixa: 24, chave: "git", nome: "Git", path: siGit.path },
  ],
]

export async function Stack() {
  const t = await getTranslations("inicio.stack")
  const c = await getTranslations("inicio.comandos")

  return (
    <section className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
        <Comando texto={c("stack")} className="mb-4" />
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
          {t("titulo")}
        </h2>
        <p className="mt-3 font-mono text-sm text-muted-foreground">
          {t("nota")}
        </p>
      </div>
      <BuscaStack
        linhas={LINHAS}
        rotulos={{
          campo: t("busca"),
          faixa: t("titulo"),
          nada: t("nada"),
          resultados: t("resultados"),
        }}
      />
    </section>
  )
}
