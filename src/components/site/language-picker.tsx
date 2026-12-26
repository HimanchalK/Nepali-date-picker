"use client"

import { setLanguage, useLanguage } from "@/lib/language"

/**
 * The language of every component on the site. The mark behind the chosen one
 * is placed by the stylesheet, so it is right before any script runs.
 */
export function LanguagePicker() {
  const { locale } = useLanguage()
  return (
    <fieldset
      title="Language of the components"
      className="mx-0.5 sm:mx-1.5 text-[0.8125rem] font-medium"
    >
      <legend className="sr-only">Language of the components</legend>
      <div className="relative flex h-11 items-center before:absolute before:inset-x-0 before:inset-y-1.5 before:rounded-lg before:bg-card/60 after:absolute after:inset-y-2 after:left-0.5 after:w-9 sm:after:w-10 after:rounded-md after:bg-primary after:transition-[translate] after:duration-200 after:ease-out motion-reduce:after:transition-none in-data-[language=ne]:after:translate-x-full">
        {(
          [
            ["en", "ENG", "English"],
            ["ne", "NP", "Nepali"],
          ] as const
        ).map(([value, label, name]) => (
          <label
            key={value}
            className={`relative z-10 flex h-full w-9 sm:w-10 cursor-pointer items-center justify-center rounded-md transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring ${
              value === "en"
                ? "ml-0.5 text-primary-foreground in-data-[language=ne]:text-muted-foreground in-data-[language=ne]:hover:text-foreground"
                : "mr-0.5 text-muted-foreground hover:text-foreground in-data-[language=ne]:text-primary-foreground in-data-[language=ne]:hover:text-primary-foreground"
            }`}
          >
            <input
              type="radio"
              name="component-language"
              value={value}
              aria-label={`${label}, ${name}`}
              checked={locale === value}
              onChange={() => setLanguage(value)}
              className="sr-only"
            />
            <span className="leading-none">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
