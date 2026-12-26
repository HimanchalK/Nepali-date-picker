"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { Value, dateCode as code } from "@/components/home/value"
import { cn } from "@/lib/utils"
import type { NepaliAddress } from "@/registry/nepali/lib/nepali-address"
import { convertBSToAD } from "@/registry/nepali/lib/nepali-date"
import {
  getFiscalPeriod,
  type FiscalPeriod,
} from "@/registry/nepali/lib/nepali-fiscal-year"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDateRangePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

type Locale = "en" | "ne"

const Calendar = dynamic(
  () =>
    import("@/components/home/hero-calendar").then(
      (module) => module.HeroCalendar
    ),
  // It starts on today, which is only known in the browser.
  { ssr: false, loading: () => <div className="h-[25.25rem]" /> }
)

// What the fields start with. Clearing one shows what an empty field gives.
const BIRTH_DATE = convertBSToAD({ year: 2055, month: 3, day: 12 })!
const LEAVE = {
  from: convertBSToAD({ year: 2083, month: 8, day: 5 })!,
  to: convertBSToAD({ year: 2083, month: 8, day: 12 })!,
}
const FISCAL_YEAR = getFiscalPeriod("year", 2083)!
const POKHARA = { province: 4, district: 38, municipality: 414, ward: 6 }

const Settings = React.createContext<{
  locale: Locale
  setLocale: (locale: Locale) => void
}>({ locale: "ne", setLocale: () => {} })

export const useLocale = () => React.use(Settings).locale

export function Playground({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = React.useState<Locale>("ne")
  const settings = React.useMemo(() => ({ locale, setLocale }), [locale])
  return <Settings value={settings}>{children}</Settings>
}

const ACCENTS = [
  { id: "blue", label: "Blue", swatch: "bg-[#2b4fc4] dark:bg-[#9db5ff]" },
  { id: "green", label: "Green", swatch: "bg-[#1d7a4e] dark:bg-[#7fd6a6]" },
  { id: "plum", label: "Plum", swatch: "bg-[#8b3a9c] dark:bg-[#dfa3ec]" },
  { id: "orange", label: "Orange", swatch: "bg-[#b4500b] dark:bg-[#ffb27a]" },
]

/** Switches the language and main colour of every field on the page. */
export function PlaygroundControls() {
  const { locale, setLocale } = React.use(Settings)
  const [accent, setAccent] = React.useState("blue")

  // On <html>, because popovers are rendered outside this page's own elements.
  React.useEffect(() => {
    document.documentElement.dataset.accent = accent
    return () => {
      delete document.documentElement.dataset.accent
    }
  }, [accent])

  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
      <fieldset>
        <legend className="mb-1.5 text-sm text-muted-foreground">
          Language of the fields
        </legend>
        <div className="flex rounded-lg border bg-card p-0.5">
          {(["ne", "en"] as const).map((value) => (
            <label
              key={value}
              className="flex h-10 cursor-pointer items-center rounded-md px-4 text-muted-foreground hover:text-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background"
            >
              <input
                type="radio"
                name="language"
                value={value}
                checked={locale === value}
                onChange={() => setLocale(value)}
                className="sr-only"
              />
              <span lang={value} className="nudge">
                {value === "ne" ? "नेपाली" : "English"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-1.5 text-sm text-muted-foreground">
          Your theme colour
        </legend>
        <div className="flex h-11.5 items-center gap-1">
          {ACCENTS.map(({ id, label, swatch }) => (
            <label
              key={id}
              title={label}
              className="flex size-11 cursor-pointer items-center justify-center rounded-full has-checked:[&>span]:ring-2 has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="colour"
                value={id}
                checked={accent === id}
                onChange={() => setAccent(id)}
                aria-label={label}
                className="sr-only"
              />
              <span
                className={cn(
                  "size-6 rounded-full ring-foreground ring-offset-3 ring-offset-background",
                  swatch
                )}
              />
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

/** The calendar that hangs from the headline bar. */
export function HeroCalendar() {
  const { locale } = React.use(Settings)
  return <Calendar locale={locale} />
}

/** Without `htmlFor` it is plain text: a button already says what it does. */
function Label({
  htmlFor,
  lang,
  children,
}: {
  htmlFor?: string
  lang: Locale
  children: string
}) {
  const Tag = htmlFor ? "label" : "p"
  return (
    <Tag
      htmlFor={htmlFor}
      lang={lang}
      className="mb-1.5 block leading-snug font-medium"
    >
      {children}
    </Tag>
  )
}

/** A field hanging from its own piece of line. */
function FieldCard({
  title,
  href,
  text,
  value,
  source,
  tone,
  children,
}: {
  title: string
  href: string
  text: string
  value: string
  source: React.ReactNode
  tone: string
  children: React.ReactNode
}) {
  return (
    <section
      style={{ "--tone": `var(--tone-${tone})` } as React.CSSProperties}
      className="min-w-0 border-t-6 border-(--tone) pt-4"
    >
      <h3 className="text-xl leading-snug font-semibold tracking-tight">
        <Link
          href={`/docs/components/${href}`}
          className="group inline-flex items-center gap-2 rounded-sm outline-none hover:underline hover:decoration-(--tone) hover:decoration-2 hover:underline-offset-6 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {title}
          <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
        </Link>
      </h3>
      <p className="mt-0.5 mb-5 leading-snug text-muted-foreground">{text}</p>
      {children}
      <Value>{value}</Value>
      <details className="mt-1.5">
        <summary className="-ml-1 inline-flex h-9 cursor-pointer items-center rounded-sm px-1 text-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring">
          Install and use
        </summary>
        <div className="mt-1.5">{source}</div>
      </details>
    </section>
  )
}

export type FieldName =
  | "text"
  | "input"
  | "range"
  | "fiscal"
  | "address"
  | "amount"
  | "phone"

/** Every other field, working. `sources` is their highlighted code. */
export function FieldGrid({
  sources,
}: {
  sources: Record<FieldName, React.ReactNode>
}) {
  const { locale } = React.use(Settings)
  const ne = locale === "ne"
  const [name, setName] = React.useState("नमस्ते ")
  const [date, setDate] = React.useState<Date | undefined>(BIRTH_DATE)
  const [range, setRange] = React.useState<DateRange | undefined>(LEAVE)
  const [period, setPeriod] = React.useState<FiscalPeriod | undefined>(
    FISCAL_YEAR
  )
  const [address, setAddress] = React.useState<NepaliAddress>(POKHARA)
  const [amount, setAmount] = React.useState<number | undefined>(150000)
  const [phone, setPhone] = React.useState<string | undefined>("+9779841234567")

  return (
    <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
      <FieldCard
        title="Nepali text"
        href="text-input"
        text="Type “mero naam” on any keyboard. No special capitals."
        value={`"${name}"`}
        source={sources.text}
        tone="rose"
      >
        <Label htmlFor="home-text" lang={locale}>
          {ne ? "सन्देश" : "Message"}
        </Label>
        <NepaliTextInput
          id="home-text"
          locale={locale}
          value={name}
          onValueChange={setName}
          className="h-11"
        />
      </FieldCard>
      <FieldCard
        title="Typed date"
        href="date-input"
        text="Type the digits, the dashes are added."
        value={code(date)}
        source={sources.input}
        tone="blue"
      >
        <Label htmlFor="home-date" lang={locale}>
          {ne ? "जन्म मिति" : "Date of birth"}
        </Label>
        <NepaliDateInput
          id="home-date"
          locale={locale}
          value={date}
          onValueChange={setDate}
          className="h-11"
        />
      </FieldCard>
      <FieldCard
        title="Date range"
        href="date-picker"
        text="Leave, bookings, reports: a first and a last day."
        value={
          range?.from
            ? `{ from: ${code(range.from)}, to: ${code(range.to)} }`
            : "undefined"
        }
        source={sources.range}
        tone="blue"
      >
        <Label lang={locale}>
          {ne ? "बिदाको अवधि" : "Leave dates"}
        </Label>
        <NepaliDateRangePicker
          locale={locale}
          value={range}
          onValueChange={setRange}
          className="h-11 w-full"
        />
      </FieldCard>
      <FieldCard
        title="Fiscal year"
        href="fiscal-year-picker"
        text="Shrawan to Asar, or one quarter or month of it."
        value={
          period
            ? `{ from: ${code(period.from)}, to: ${code(period.to)} }`
            : "undefined"
        }
        source={sources.fiscal}
        tone="slate"
      >
        <Label lang={locale}>
          {ne ? "आर्थिक वर्ष" : "Fiscal year"}
        </Label>
        <NepaliFiscalYearPicker
          locale={locale}
          value={period}
          onValueChange={setPeriod}
          className="h-11 w-full"
        />
      </FieldCard>
      <FieldCard
        title="Rupees"
        href="amount-input"
        text="Lakh and crore commas as you type, and the words."
        value={amount === undefined ? "undefined" : String(amount)}
        source={sources.amount}
        tone="green"
      >
        <Label htmlFor="home-amount" lang={locale}>
          {ne ? "रकम" : "Amount"}
        </Label>
        <NepaliAmountInput
          id="home-amount"
          locale={locale}
          value={amount}
          onValueChange={setAmount}
          words
          className="[&_[data-slot=input-group]]:h-11"
        />
      </FieldCard>
      <FieldCard
        title="Address"
        href="address-picker"
        text="Search 753 local levels by name, or choose step by step."
        value={`{ ${Object.entries(address)
          .map(([level, id]) => `${level}: ${id}`)
          .join(", ")} }`}
        source={sources.address}
        tone="rose"
      >
        <NepaliAddressPicker
          locale={locale}
          value={address}
          onValueChange={setAddress}
          search
          className="[&_[data-slot=input-group]]:h-11 [&_select]:h-11"
        />
      </FieldCard>
      <FieldCard
        title="Phone"
        href="phone-input"
        text="Typed any way people write it, then tidied up."
        value={phone ? `"${phone}"` : "undefined"}
        source={sources.phone}
        tone="gold"
      >
        <Label htmlFor="home-phone" lang={locale}>
          {ne ? "मोबाइल नम्बर" : "Mobile number"}
        </Label>
        <NepaliPhoneInput
          id="home-phone"
          locale={locale}
          value={phone}
          onValueChange={setPhone}
          className="h-11"
        />
      </FieldCard>
    </div>
  )
}
