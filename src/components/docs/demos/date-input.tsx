"use client"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"

export function InputDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="typed-date">{say("Joining date")}</FieldLabel>
      <NepaliDateInput id="typed-date" locale={locale} />
    </Field>
  )
}
