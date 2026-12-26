"use client"

import * as React from "react"

import { Field, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

export function PhoneDemo() {
  const { locale, say, t } = useLanguage()
  const [phone, setPhone] = React.useState<string>()
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="mobile">{say("Mobile number")}</FieldLabel>
      <NepaliPhoneInput id="mobile" locale={locale} value={phone} onValueChange={setPhone} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {phone ? t(`Your code gets ${phone}.`, `तपाईंको कोडले पाउँछ: ${phone}`) : t("No complete number yet.", "नम्बर पूरा भएको छैन।")}
      </p>
    </Field>
  )
}
