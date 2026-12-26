"use client"

import { useLanguage } from "@/lib/language"
import { NepaliApplicationForm } from "@/registry/nepali/blocks/nepali-application-form"

export function ApplicationFormDemo() {
  const { locale } = useLanguage()
  return <NepaliApplicationForm locale={locale} />
}
