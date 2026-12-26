"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"

export function AmountDemo() {
  const { locale, say } = useLanguage()
  const [amount, setAmount] = React.useState<number | undefined>(1250000)
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="loan-amount">{say("Loan amount")}</FieldLabel>
      <NepaliAmountInput
        id="loan-amount"
        locale={locale}
        value={amount}
        onValueChange={setAmount}
        words
      />
    </Field>
  )
}

export function NepaliAmountDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="salary">मासिक तलब</FieldLabel>
      <NepaliAmountInput
        id="salary"
        locale="ne"
        defaultValue={45500}
        paisa={false}
        words
      />
    </Field>
  )
}
