"use client"

import { cn } from "@/lib/utils"

/** Peças do fim da página: o link de um caso e a seta maciça. */

export const linkCaso = (slug: string) =>
  ({ params: { slug }, pathname: "/casos/[slug]" }) as const

/**
 * A seta maciça da página de projeto: aponta ↗ e, no hover (ou foco) do
 * `group`, deita para → e acende.
 */
export function SetaMacica({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn(
        "block size-[0.56em] -rotate-45 text-foreground/40 transition-[rotate,color,filter] duration-500 ease-spring group-hover:rotate-0 group-hover:text-vinho-claro group-hover:drop-shadow-md group-hover:drop-shadow-vinho-claro/50 group-focus-visible:rotate-0 group-focus-visible:text-vinho-claro motion-reduce:transition-none",
        className,
      )}
    >
      <path d="M3 10.4h12.6l-4.5-4.5 2.3-2.3L21.8 12l-8.4 8.4-2.3-2.3 4.5-4.5H3z" />
    </svg>
  )
}
