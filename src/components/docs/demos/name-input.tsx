"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import {
  NepaliNameInput,
  type NepaliName,
} from "@/registry/nepali/ui/nepali-name-input"

export function NameDemo() {
  const { locale, t } = useLanguage()
  const [name, setName] = React.useState<NepaliName>({ en: "", ne: "" })
  return (
    <div className="w-full max-w-lg space-y-14">
      <NepaliNameInput
        locale={locale}
        value={name}
        onValueChange={setName}
        placeholders={{ en: "Sita Shrestha", ne: "सीता श्रेष्ठ" }}
        autoComplete="off"
      />
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {name.en || name.ne
          ? t(`Your code gets { en: "${name.en}", ne: "${name.ne}" }.`, `तपाईंको कोडले पाउँछ: { en: "${name.en}", ne: "${name.ne}" }`)
          : t("No name yet.", "नाम लेखिएको छैन।")}
      </p>
    </div>
  )
}

export function FatherNameDemo() {
  const { locale, say } = useLanguage()
  return (
    <div className="w-full max-w-lg">
      <NepaliNameInput
        locale={locale}
        name="father"
        labels={{
          en: say("Father’s name in English"),
          ne: say("Father’s name in Nepali"),
        }}
        autoComplete="off"
      />
    </div>
  )
}
