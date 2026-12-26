"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import {
  formatNepaliAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"

export function AddressDemo() {
  const { locale, t } = useLanguage()
  const [address, setAddress] = React.useState<NepaliAddress>({})
  return (
    <div className="w-full max-w-lg space-y-4">
      <NepaliAddressPicker locale={locale} value={address} onValueChange={setAddress} />
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {formatNepaliAddress(address, locale) || t("No address picked yet.", "ठेगाना छानिएको छैन।")}
      </p>
    </div>
  )
}

export function AddressSearchDemo() {
  const { locale } = useLanguage()
  return (
    <div className="w-full max-w-lg">
      <NepaliAddressPicker locale={locale} search />
    </div>
  )
}

export function DistrictDemo() {
  const { locale } = useLanguage()
  return (
    <div className="w-full max-w-lg">
      <NepaliAddressPicker smallest="district" locale={locale} />
    </div>
  )
}
