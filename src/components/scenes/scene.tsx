"use client"

import { SCENES, Stage, type SceneName } from "@/components/scenes/scenes"
import { useStep } from "@/components/scenes/use-step"

/**
 * One film in front of the sky, from its first step. Decoration: whatever it
 * shows is also said in words next to it. Change its key to start it over.
 * It brings all the drawings and their data, so load it when it is to play.
 */
export function Scene({
  name,
  playing,
  onEnd,
  className,
}: {
  name: SceneName
  playing: boolean
  onEnd?: () => void
  className?: string
}) {
  const step = useStep(SCENES[name].timing, playing, 0, onEnd)
  return (
    <Stage name={name} step={step} playing={playing} className={className} />
  )
}
