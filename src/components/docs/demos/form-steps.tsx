"use client"

import * as React from "react"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useLanguage } from "@/lib/language"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import {
  NepaliStepForm,
  NepaliSteps,
} from "@/registry/nepali/ui/nepali-form-steps"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

export function StepFormDemo() {
  const { locale, say, t } = useLanguage()
  const [sent, setSent] = React.useState<string>()
  return (
    <div className="w-full max-w-lg">
      <NepaliStepForm
        locale={locale}
        steps={[
          {
            label: say("Student"),
            content: (
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="step-name">{say("Name")}</FieldLabel>
                  <NepaliTextInput locale={locale} id="step-name" name="student" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="step-dob">{say("Date of birth")}</FieldLabel>
                  <NepaliDateInput id="step-dob" name="dob" locale={locale} required />
                </Field>
              </FieldGroup>
            ),
          },
          {
            label: say("Parent"),
            content: (
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="step-parent">{say("Parent’s name")}</FieldLabel>
                  <NepaliTextInput locale={locale} id="step-parent" name="parent" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="step-phone">{say("Phone")}</FieldLabel>
                  <NepaliPhoneInput id="step-phone" name="phone" locale={locale} />
                </Field>
              </FieldGroup>
            ),
          },
          {
            label: say("Address"),
            content: <NepaliAddressPicker name="address" smallest="district" locale={locale} />,
          },
        ]}
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("student")).trim())
        }}
      />
      <p role="status" className="mt-4 min-h-6 text-center">
        {sent &&
          t(`The form for ${sent} was sent.`, `${sent}को फारम पेस भयो।`)}
      </p>
    </div>
  )
}

export function StepsDemo() {
  const { locale, say, t } = useLanguage()
  const [step, setStep] = React.useState(1)
  return (
    <NepaliSteps
      aria-label={t("Steps of an application", "निवेदनका चरण")}
      locale={locale}
      current={step}
      onStepChange={setStep}
      steps={[{ label: say("Apply") }, { label: say("Upload") }, { label: say("Pay") }, { label: say("Done") }]}
    />
  )
}
