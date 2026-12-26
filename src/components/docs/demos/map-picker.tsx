"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliMapPicker } from "@/registry/nepali/ui/nepali-map-picker"

export function MapDemo() {
  const { locale } = useLanguage()
  const [address, setAddress] = React.useState<NepaliAddress>({})
  return (
    <div className="w-full space-y-6">
      <NepaliMapPicker locale={locale} value={address} onValueChange={setAddress} />
      <NepaliAddressPicker
        locale={locale}
        smallest="district"
        value={address}
        onValueChange={setAddress}
      />
    </div>
  )
}

export function ProvinceMapDemo() {
  const { locale } = useLanguage()
  return <NepaliMapPicker smallest="province" locale={locale} />
}
