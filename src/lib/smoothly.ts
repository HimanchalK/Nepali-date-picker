import { flushSync } from "react-dom"

/** Fades the whole page from one look to the other, where that is wanted. */
export function smoothly(change: () => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches
  if (still || !document.startViewTransition) change()
  else document.startViewTransition(() => flushSync(change))
}
