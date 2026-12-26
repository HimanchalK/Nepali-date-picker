"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

export function TextDemo() {
  const { locale, say } = useLanguage()
  const [name, setName] = React.useState("")
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="full-name">{say("Full name in Nepali")}</FieldLabel>
      <NepaliTextInput
        id="full-name"
        locale={locale}
        value={name}
        onValueChange={setName}
        placeholder="sita kumari shrestha"
      />
    </Field>
  )
}

export function TextAreaDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="message">{say("Message")}</FieldLabel>
      <NepaliTextInput id="message" locale={locale} rows={4} />
    </Field>
  )
}
