import type { Locale } from "@portfolio/content"

/** Data AAAA-MM-DD por extenso curto no idioma da página, sem fuso. */
export function formatarData(data: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(data))
}

/** Mês e ano (AAAA-MM) curtos: "out/2025" em pt e es, "Oct 2025" em en. */
export function formatarMes(data: string, locale: Locale) {
  const mes = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(`${data}-01`))
    .replace(".", "")
  const ano = data.slice(0, 4)
  return locale === "en" ? `${mes} ${ano}` : `${mes}/${ano}`
}

/** Período "out/2025 – mar/2026"; sem fim, termina em `hoje`. */
export function formatarPeriodo(
  periodo: { fim?: null | string; hoje: string; inicio: string },
  locale: Locale,
) {
  const fim = periodo.fim ? formatarMes(periodo.fim, locale) : periodo.hoje
  return `${formatarMes(periodo.inicio, locale)} – ${fim}`
}
