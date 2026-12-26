import {
  DISTRICT_ROWS,
  MUNICIPALITY_ROWS,
  PROVINCE_ROWS,
} from "@/registry/nepali/lib/nepali-address-data"

export type NepaliLocale = "en" | "ne"

/** Ids of the places, from the largest down. Any of them can be missing. */
export interface NepaliAddress {
  province?: number
  district?: number
  /** Any local level, rural municipalities included. */
  municipality?: number
  /** Ward number, from 1. */
  ward?: number
}

export interface Place {
  id: number
  name: Record<NepaliLocale, string>
}

export interface District extends Place {
  province: number
}

export interface Municipality extends Place {
  district: number
  /** The name with what it is: "Pokhara Metropolitan City". */
  fullName: Record<NepaliLocale, string>
  /** Number of wards. */
  wards: number
}

const KINDS = {
  1: { en: "Metropolitan City", ne: "महानगरपालिका" },
  2: { en: "Sub-Metropolitan City", ne: "उपमहानगरपालिका" },
  3: { en: "Municipality", ne: "नगरपालिका" },
  4: { en: "Rural Municipality", ne: "गाउँपालिका" },
}

export const PROVINCES: readonly Place[] = PROVINCE_ROWS.map(
  ([id, en, ne]) => ({ id, name: { en, ne } })
)

export const DISTRICTS: readonly District[] = DISTRICT_ROWS.map(
  ([id, province, en, ne]) => ({ id, province, name: { en, ne } })
)

export const MUNICIPALITIES: readonly Municipality[] = MUNICIPALITY_ROWS.map(
  ([id, district, kind, wards, en, ne]) => ({
    id,
    district,
    wards,
    name: { en, ne },
    fullName: { en: `${en} ${KINDS[kind].en}`, ne: `${ne} ${KINDS[kind].ne}` },
  })
)

/**
 * A ward number in the digits of the language. Not `toLocaleString("ne")`:
 * Chrome has no Nepali locale data and would write "6" for "६".
 */
export function formatWard(ward: number, locale: NepaliLocale = "en") {
  return locale === "ne"
    ? String(ward).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])
    : String(ward)
}

const find = <T extends Place>(places: readonly T[], id?: number) =>
  places.find((place) => place.id === id)

/** The way people write it: "Birtamod-5, Jhapa", or "बिर्तामोड-५, झापा". */
export function formatShortAddress(
  { district, municipality, ward }: NepaliAddress,
  locale: NepaliLocale = "en"
): string {
  let local = find(MUNICIPALITIES, municipality)?.name[locale]
  if (local && ward) local += `-${formatWard(ward, locale)}`
  return [local, find(DISTRICTS, district)?.name[locale]]
    .filter(Boolean)
    .join(", ")
}

/**
 * "Pokhara Metropolitan City-6, Kaski, Gandaki Province", or in Nepali
 * "पोखरा महानगरपालिका-६, कास्की, गण्डकी प्रदेश". Missing parts are left out.
 */
export function formatNepaliAddress(
  { province, district, municipality, ward }: NepaliAddress,
  locale: NepaliLocale = "en"
): string {
  let local = find(MUNICIPALITIES, municipality)?.fullName[locale]
  if (local && ward) local += `-${formatWard(ward, locale)}`
  const region = find(PROVINCES, province)?.name[locale]
  return [
    local,
    find(DISTRICTS, district)?.name[locale],
    region && `${region} ${locale === "ne" ? "प्रदेश" : "Province"}`,
  ]
    .filter(Boolean)
    .join(", ")
}
