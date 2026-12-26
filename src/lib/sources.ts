export interface Source {
  title: string
  href: string
  /** What was taken from it, or checked against it. */
  use: string
}

export interface SourceGroup {
  title: string
  /** Day it was last compared, as yyyy-MM-dd. */
  checked: string
  /** What is made with it, as addresses in `docs.ts`. */
  usedBy: string[]
  sources: Source[]
  /** What is not certain. */
  open?: string
}

/**
 * Where the facts come from, for the page at /docs/sources. A new component or
 * tool that states a rate, a rule or a list adds what it is based on here.
 */
export const SOURCES: SourceGroup[] = [
  {
    title: "Bills and tax",
    checked: "2026-12-26",
    usedBy: ["/docs/components/receipt"],
    sources: [
      {
        title: "Inland Revenue Department: form of a tax invoice, 2081",
        href: "https://bizsewa.com/wp-content/uploads/2024/07/New-Vat-Bill-Format.pdf",
        use: "What a कर बीजक has to show (अनुसूची ५), and HS codes. This is a copy on another site.",
      },
      {
        title: "VAT Act, Schedule 1: goods without VAT",
        href: "https://nepallaws.com/Laws/value-added-tax-act-2052/schedule-1-relating-to-sub-section-3-of-section-5-of-value-added-tax-act-2052-1996/list-of-vat-exempt-goods-and-services/",
        use: "Rice and vegetables are exempt.",
      },
      {
        title: "Nepal Taxes: rules for invoices",
        href: "https://nepaltaxes.com/provisions-relating-to-invoices-guide-to-invoice-abbreviated-tax-invoice/",
        use: "How to find the VAT in a price that has it: rate ÷ (100 + rate).",
      },
    ],
    open: "Tax rules change with the yearly budget. Ask an accountant before you rely on them.",
  },
  {
    title: "Dates",
    checked: "2026-12-22",
    usedBy: ["/docs/components/calendar", "/docs/date-functions"],
    sources: [
      {
        title: "Hamro Patro",
        href: "https://www.hamropatro.com",
        use: "Month lengths of BS 2062, 2083, 2087, 2096 and 2099, where published datasets disagree.",
      },
      {
        title: "Rat32 Nepali Calendar",
        href: "https://nepalicalendar.rat32.com",
        use: "Month lengths of BS 1993.",
      },
    ],
    open: "BS 1991 is only backed by two datasets. BS 2084 onwards is not official until it is published.",
  },
  {
    title: "Places",
    checked: "2026-12-24",
    usedBy: ["/docs/components/address-picker", "/docs/components/map-picker"],
    sources: [
      {
        title: "local-states-nepal",
        href: "https://github.com/sagautam5/local-states-nepal",
        use: "Provinces, districts, local levels and wards, with about 100 spellings corrected. MIT, Sagar Gautam.",
      },
      {
        title: "nepali-geo-pro-max",
        href: "https://www.npmjs.com/package/nepali-geo-pro-max",
        use: "Compared with it: all 753 local levels match.",
      },
      {
        title: "nepal-geojson",
        href: "https://github.com/Acesmndr/nepal-geojson",
        use: "Outlines of the map, simplified. MIT, Aashish Manandhar.",
      },
    ],
    open: "The number of wards in Janakpurdham and Ilam is disputed. Spellings have not been checked against a government list.",
  },
  {
    title: "Phone numbers and typing",
    checked: "2026-12-26",
    usedBy: ["/docs/components/phone-input", "/docs/text-functions"],
    sources: [
      {
        title: "libphonenumber",
        href: "https://github.com/google/libphonenumber",
        use: "Area codes of landlines.",
      },
      {
        title: "preeti2unicode",
        href: "https://www.npmjs.com/package/preeti2unicode",
        use: "Keys of the Preeti font. MIT.",
      },
      {
        title: "nepali-keyboard-layouts",
        href: "https://www.npmjs.com/package/nepali-keyboard-layouts",
        use: "Keys of the Preeti font, a second time. MIT.",
      },
    ],
  },
]
