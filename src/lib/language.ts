"use client"

import * as React from "react"

import { LANGUAGE_KEY as KEY, type Language } from "@/lib/language-script"
import { SAMPLES, type Sample } from "@/lib/samples"

export type { Language }

const root = () => document.documentElement

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(root(), { attributeFilter: ["data-language"] })
  return () => observer.disconnect()
}

export function setLanguage(language: Language) {
  root().dataset.language = language
  // The words change under a short blur, which hides the jump.
  document.querySelectorAll("[data-follows-language], .squared > *").forEach((element) =>
    element.animate?.(
      { opacity: [0.3, 1], filter: ["blur(3px)", "blur(0)"] },
      { duration: 220, easing: "ease-out" }
    )
  )
  try {
    localStorage.setItem(KEY, language)
  } catch {
    // Private windows may refuse. It then lasts until the page closes.
  }
}

/**
 * The language chosen at the top of the site. It is that of the components and
 * their examples. The site itself is in English.
 */
export function useLanguage() {
  const locale = React.useSyncExternalStore<Language>(
    subscribe,
    () => (root().dataset.language === "ne" ? "ne" : "en"),
    () => "en"
  )
  return React.useMemo(
    () => ({
      locale,
      t: (en: string, ne: string) => (locale === "ne" ? ne : en),
      /** A word of the examples. */
      say: (sample: Sample): string =>
        locale === "ne" ? SAMPLES[sample] : sample,
    }),
    [locale]
  )
}
