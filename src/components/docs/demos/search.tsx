"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import type { Sample } from "@/lib/samples"
import type { SearchOption } from "@/registry/nepali/lib/nepali-search"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"

type SampleOption = SearchOption & { description: Sample }

/** The names stay in Nepali, as they are stored. Finding them is the point. */
function useOptions(options: SampleOption[]) {
  const { say } = useLanguage()
  return React.useMemo(
    () =>
      options.map((option) => ({
        ...option,
        description: say(option.description),
      })),
    [options, say]
  )
}

const STUDENTS: SampleOption[] = [
  { value: "101", label: "सीता श्रेष्ठ", description: "Class 5, roll no. 1" },
  { value: "102", label: "राम बहादुर थापा", description: "Class 5, roll no. 2" },
  { value: "103", label: "अनिता श्रेष्ठ", description: "Class 6, roll no. 4" },
  { value: "104", label: "दीपक लिम्बू", description: "Class 6, roll no. 7" },
  { value: "105", label: "पूजा पौडेल", description: "Class 7, roll no. 3" },
  { value: "106", label: "कृष्ण खतिवडा", description: "Class 7, roll no. 9" },
  { value: "107", label: "फूलमाया तामाङ", description: "Class 8, roll no. 5" },
  { value: "108", label: "विष्णु क्षेत्री", description: "Class 8, roll no. 6" },
]

export function SearchDemo() {
  const { locale, say, t } = useLanguage()
  const [student, setStudent] = React.useState<string>()
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="student">{say("Student")}</FieldLabel>
      <NepaliSearch
        id="student"
        locale={locale}
        options={useOptions(STUDENTS)}
        value={student}
        onValueChange={setStudent}
        placeholder={t("Try “shrestha” or “pooja”", "“shrestha” वा “pooja” लेख्नुहोस्")}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {student ? t(`Your code gets "${student}".`, `तपाईंको कोडले पाउँछ: "${student}"`) : t("No student picked yet.", "विद्यार्थी छानिएको छैन।")}
      </p>
    </Field>
  )
}

const PRODUCTS: SampleOption[] = [
  { value: "rice", label: "चामल", description: "Rs. 2,150 a sack", keywords: ["rice"] },
  { value: "lentils", label: "मुसुरो दाल", description: "Rs. 185 a kg", keywords: ["lentils", "daal"] },
  { value: "oil", label: "तोरीको तेल", description: "Rs. 320 a litre", keywords: ["mustard oil"] },
  { value: "salt", label: "नुन", description: "Rs. 30 a packet", keywords: ["salt"] },
  { value: "tea", label: "चियापत्ती", description: "Sold out", keywords: ["tea"], disabled: true },
]

export function ProductSearchDemo() {
  const { locale, say } = useLanguage()
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="product">{say("Product")}</FieldLabel>
      <NepaliSearch id="product" locale={locale} options={useOptions(PRODUCTS)} />
    </Field>
  )
}
