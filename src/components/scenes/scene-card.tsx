"use client"

import * as React from "react"
import Link from "next/link"
import { RotateCcwIcon } from "lucide-react"

import type { SceneName } from "@/components/scenes/scenes"
import { useReducedMotion } from "@/components/scenes/use-step"

/** Loaded when one is to play. Until then the still picture stays. */
const Scene = React.lazy(() =>
  import("@/components/scenes/scene").then(({ Scene }) => ({ default: Scene }))
)

/** A page of the docs with its scene, which plays under the pointer or focus. */
export function SceneCard({
  href,
  title,
  description,
  scene,
  children,
}: {
  href: string
  title: string
  description: string
  scene: SceneName
  /** The `StillScene`. */
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const [active, setActive] = React.useState(false)
  const playing = active && !reduced
  return (
    <Link
      href={href}
      onPointerEnter={() => setActive(true)}
      onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="lift group flex flex-col overflow-hidden rounded-xl border bg-card outline-none hover:border-input focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <React.Suspense fallback={children}>
        {playing ? <Scene name={scene} playing /> : children}
      </React.Suspense>
      <span className="block px-4 pt-3.5 pb-4">
        <span className="block text-lg leading-snug font-semibold transition-colors group-hover:text-primary">
          {title}
        </span>
        <span className="mt-0.5 block leading-snug text-pretty text-muted-foreground">
          {description}
        </span>
      </span>
    </Link>
  )
}

/** At the top of a page: plays once, and again when asked. */
export function SceneOnce({
  name,
  children,
}: {
  name: SceneName
  /** The `StillScene`. */
  children: React.ReactNode
}) {
  const reduced = useReducedMotion()
  const [run, setRun] = React.useState(0)
  const [ended, setEnded] = React.useState(false)
  const end = React.useCallback(() => setEnded(true), [])
  const wanted = !reduced || run > 0
  return (
    <div className="relative">
      <React.Suspense fallback={children}>
        {wanted ? (
          <Scene
            key={run}
            name={name}
            playing={!ended}
            onEnd={end}
            className="rounded-xl"
          />
        ) : (
          children
        )}
      </React.Suspense>
      <button
        type="button"
        aria-label="Play again"
        title="Play again"
        onClick={() => {
          setEnded(false)
          setRun((count) => count + 1)
        }}
        className="press absolute right-1 bottom-1 inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-stage-ink/80 outline-none hover:bg-stage-ink/15 hover:text-stage-ink focus-visible:ring-2 focus-visible:ring-stage-ink"
      >
        <RotateCcwIcon
          aria-hidden
          // One turn back for every time it was pressed.
          style={{ rotate: `${run * -360}deg` }}
          className="size-4.5 transition-[rotate] duration-500 ease-out motion-reduce:transition-none"
        />
      </button>
    </div>
  )
}
