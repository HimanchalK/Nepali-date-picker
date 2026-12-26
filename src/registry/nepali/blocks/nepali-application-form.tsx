"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  formatShortAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import { followText } from "@/registry/nepali/lib/nepali-text"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

const TEXT = {
  en: {
    nameEn: "Full name in English",
    nameNe: "Full name in Nepali",
    birthDate: "Date of birth (BS)",
    phone: "Mobile number",
    address: "Permanent address",
    salary: "Expected monthly salary",
    about: "About you, in Nepali",
    submit: "Send application",
    reset: "Clear",
  },
  ne: {
    nameEn: "पूरा नाम (अङ्ग्रेजीमा)",
    nameNe: "पूरा नाम (नेपालीमा)",
    birthDate: "जन्म मिति (वि.सं.)",
    phone: "मोबाइल नम्बर",
    address: "स्थायी ठेगाना",
    salary: "अपेक्षित मासिक तलब",
    about: "आफ्नो बारेमा",
    submit: "आवेदन पठाउनुहोस्",
    reset: "हटाउनुहोस्",
  },
}

/**
 * Job application with the fields most Nepali forms ask for. It is a plain
 * form: pass a server action as `action`, or read `new FormData(form)` in
 * `onSubmit`. The date arrives in AD, the address as ids and as text, the salary
 * in rupees. The Nepali name and the permanent address fill themselves in, and
 * can be edited.
 */
export function NepaliApplicationForm({
  locale = "en",
  onReset,
  ...props
}: Omit<React.ComponentProps<"form">, "children"> & { locale?: "en" | "ne" }) {
  const id = React.useId()
  const text = TEXT[locale]
  const [name, setName] = React.useState({ en: "", ne: "" })
  const [place, setPlace] = React.useState<NepaliAddress>({})
  /** The text of the address field, and the part of it that comes from the lists. */
  const [address, setAddress] = React.useState({ text: "", filled: "" })

  // Once a ward is chosen, and again in another language. Anything written
  // around it, such as a tole, stays.
  const filled = place.ward ? formatShortAddress(place, locale) : ""
  if (filled && filled !== address.filled) {
    setAddress({
      filled,
      text:
        address.text && address.filled
          ? address.text.replace(address.filled, filled)
          : address.text || filled,
    })
  }

  function handleReset(event: React.FormEvent<HTMLFormElement>) {
    onReset?.(event)
    if (event.defaultPrevented) return
    setName({ en: "", ne: "" })
    setPlace({})
    setAddress({ text: "", filled: "" })
  }

  const addressField = {
    id: `${id}-address`,
    name: "permanent-address",
    value: address.text,
    placeholder: locale === "ne" ? "बिर्तामोड-५, झापा" : "Birtamod-5, Jhapa",
    required: true,
  }
  const editAddress = (text: string) =>
    setAddress((address) => ({ ...address, text }))

  return (
    <form lang={locale} onReset={handleReset} {...props}>
      <FieldGroup>
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor={`${id}-name-en`}>{text.nameEn}</FieldLabel>
            <Input
              id={`${id}-name-en`}
              name="name-en"
              autoComplete="name"
              value={name.en}
              onChange={(event) => {
                const en = event.target.value
                setName({ en, ne: followText(name.ne, name.en, en) })
              }}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-name-ne`}>{text.nameNe}</FieldLabel>
            <NepaliTextInput
              id={`${id}-name-ne`}
              name="name-ne"
              locale={locale}
              value={name.ne}
              onValueChange={(ne) => setName((name) => ({ ...name, ne }))}
              placeholder="hari bahadur thapa"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-birth-date`}>
              {text.birthDate}
            </FieldLabel>
            <NepaliDateInput
              id={`${id}-birth-date`}
              name="birth-date"
              locale={locale}
              captionLayout="dropdown"
              disabled={(date) => date > new Date()}
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-phone`}>{text.phone}</FieldLabel>
            <NepaliPhoneInput
              id={`${id}-phone`}
              name="phone"
              locale={locale}
              required
            />
          </Field>
        </div>
        <NepaliAddressPicker
          name="address"
          locale={locale}
          onValueChange={setPlace}
          search
          required
        />
        <Field>
          <FieldLabel htmlFor={`${id}-address`}>{text.address}</FieldLabel>
          {locale === "ne" ? (
            <NepaliTextInput
              {...addressField}
              locale={locale}
              onValueChange={editAddress}
            />
          ) : (
            <Input
              {...addressField}
              onChange={(event) => editAddress(event.target.value)}
            />
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-salary`}>{text.salary}</FieldLabel>
          <NepaliAmountInput
            id={`${id}-salary`}
            name="salary"
            locale={locale}
            paisa={false}
            words
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={`${id}-about`}>{text.about}</FieldLabel>
          <NepaliTextInput
            id={`${id}-about`}
            name="about"
            locale={locale}
            rows={3}
          />
        </Field>
        <div className="flex gap-2">
          <Button type="submit">{text.submit}</Button>
          <Button type="reset" variant="ghost">
            {text.reset}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
