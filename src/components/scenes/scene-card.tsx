"use client"

import * as React from "react"
import Link from "next/link"
import { RotateCcwIcon } from "lucide-react"

import { Scene, type SceneName } from "@/components/scenes/scenes"
import { useReducedMotion } from "@/components/scenes/use-step"
import type { DocsEntry } from "@/lib/docs"

/** A page of the docs with its scene, which plays under the pointer or focus. */
export function SceneCard({
  page,
  scene,
}: {
  page: DocsEntry
  scene: SceneName
}) {
  const reduced = useReducedMotion()
  const [active, setActive] = React.useState(false)
  const playing = active && !reduced
  return (
    <Link
      href={page.href}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="group flex flex-col overflow-hidden rounded-xl border bg-card outline-none hover:border-input focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <Scene
        key={String(playing)}
        name={scene}
        playing={playing}
        from={playing ? 0 : undefined}
      />
      <span className="block px-4 pt-3.5 pb-4">
        <span className="block text-lg leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">
          {page.title}
        </span>
        <span className="mt-0.5 block leading-snug text-pretty text-muted-foreground">
          {page.description}
        </span>
      </span>
    </Link>
  )
}

/** At the top of a page: plays once, and again when asked. */
export function SceneOnce({ name }: { name: SceneName }) {
  const reduced = useReducedMotion()
  const [run, setRun] = React.useState(0)
  const [ended, setEnded] = React.useState(false)
  const end = React.useCallback(() => setEnded(true), [])
  const isStill = reduced && run === 0
  return (
    <div className="relative">
      <Scene
        key={`${run}-${isStill}`}
        name={name}
        playing={!isStill && !ended}
        from={isStill ? undefined : 0}
        onEnd={end}
        className="rounded-xl"
      />
      <button
        type="button"
        aria-label="Play again"
        title="Play again"
        onClick={() => {
          setEnded(false)
          setRun((count) => count + 1)
        }}
        className="absolute right-1 bottom-1 inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-stage-ink/80 outline-none hover:bg-stage-ink/15 hover:text-stage-ink focus-visible:ring-2 focus-visible:ring-stage-ink"
      >
        <RotateCcwIcon aria-hidden className="size-4.5" />
      </button>
    </div>
  )
}
