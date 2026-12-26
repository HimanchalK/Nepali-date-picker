"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { DisplayDemo } from "@/components/docs/display-demo"
import { Value, dateCode as code } from "@/components/home/value"
import { CopyButton } from "@/components/site/copy-button"
import { addCommand } from "@/lib/site"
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
import {
  NepaliNameInput,
  type NepaliName,
} from "@/registry/nepali/ui/nepali-name-input"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"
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

const STUDENTS = [
  "सीता श्रेष्ठ",
  "राम बहादुर थापा",
  "अनिता श्रेष्ठ",
  "दीपक लिम्बू",
  "पूजा पौडेल",
  "कृष्ण खतिवडा",
  "फूलमाया तामाङ",
]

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

/** Switches the language of every field on the page. */
export function LanguageSwitch() {
  const { locale, setLocale } = React.use(Settings)
  return (
    <fieldset>
      <legend className="sr-only">Language of the fields</legend>
      <div className="flex rounded-lg border bg-card p-0.5">
        {(["ne", "en"] as const).map((value) => (
          <label
            key={value}
            className="flex h-10 cursor-pointer items-center rounded-md px-4 text-muted-foreground hover:text-foreground has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background"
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
  )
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

/** A field to try, on a squared page, and what it is underneath. */
function FieldCard({
  title,
  href,
  text,
  value,
  className,
  children,
}: {
  title: string
  href: string
  text: string
  /** What the field hands to the code. */
  value?: string
  className?: string
  children: React.ReactNode
}) {
  const item = `nepali-${href}`
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border bg-card",
        className
      )}
    >
      <div className="squared flex flex-1 flex-col justify-center rounded-t-[inherit] border-b p-4 sm:p-6 [&_[data-slot=input-group]]:bg-card [&_[data-slot=native-select]]:bg-card">
        {children}
        {value && <Value>{value}</Value>}
      </div>
      <div className="flex items-start gap-2 py-3 pr-2 pl-4 sm:pl-6">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug font-semibold">
            <Link
              href={`/docs/components/${href}`}
              className="group inline-flex items-center gap-1.5 rounded-sm outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring"
            >
              {title}
              <ArrowRightIcon
                aria-hidden
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          </h3>
          <p className="leading-snug text-muted-foreground">{text}</p>
        </div>
        <CopyButton
          text={addCommand(item)}
          label={`Copy the install command of ${item}`}
        />
      </div>
    </section>
  )
}

/** Every field, working. */
export function FieldGrid() {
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
  const [fullName, setFullName] = React.useState<NepaliName>({
    en: "Sita Shrestha",
    ne: "सीता श्रेष्ठ",
  })
  const [student, setStudent] = React.useState<string>()
  const [phone, setPhone] = React.useState<string | undefined>("+9779841234567")

  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
      <FieldCard
        title="Calendar"
        href="calendar"
        text="Bikram Sambat, with the AD dates in small print."
        className="md:row-span-2 lg:col-span-2"
      >
        <Calendar locale={locale} />
      </FieldCard>
      <FieldCard
        title="Nepali Text"
        className="lg:col-span-2"
        href="text-input"
        text="Type “mero naam” on any keyboard. No special capitals."
        value={`"${name}"`}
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
        title="Typed Date"
        className="lg:col-span-2"
        href="date-input"
        text="Type the digits, the dashes are added."
        value={code(date)}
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
        title="Date Range"
        className="lg:col-span-2"
        href="date-picker"
        text="Leave, bookings, reports: a first and a last day."
        value={
          range?.from
            ? `{ from: ${code(range.from)}, to: ${code(range.to)} }`
            : "undefined"
        }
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
        title="Fiscal Year"
        className="lg:col-span-2"
        href="fiscal-year-picker"
        text="Shrawan to Asar, or one quarter or month of it."
        value={
          period
            ? `{ from: ${code(period.from)}, to: ${code(period.to)} }`
            : "undefined"
        }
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
        title="Address"
        className="md:col-span-2 lg:col-span-4 lg:row-span-2"
        href="address-picker"
        text="Search 753 local levels by name, or choose step by step."
        value={`{ ${Object.entries(address)
          .map(([level, id]) => `${level}: ${id}`)
          .join(", ")} }`}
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
        title="Rupees"
        className="lg:col-span-2"
        href="amount-input"
        text="Lakh and crore commas as you type, and the words."
        value={amount === undefined ? "undefined" : String(amount)}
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
        title="Phone"
        className="lg:col-span-2"
        href="phone-input"
        text="Typed any way people write it, then tidied up."
        value={phone ? `"${phone}"` : "undefined"}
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
      <FieldCard
        title="Search"
        className="lg:col-span-3"
        href="search"
        text="Type “shrestha” or “pooja” to find a Nepali name in your list."
        value={student ? `"${student}"` : "undefined"}
      >
        <Label htmlFor="home-search" lang={locale}>
          {ne ? "विद्यार्थी" : "Student"}
        </Label>
        <NepaliSearch
          id="home-search"
          locale={locale}
          options={STUDENTS}
          value={student}
          onValueChange={setStudent}
          className="[&_[data-slot=input-group]]:h-11"
        />
      </FieldCard>
      <FieldCard
        title="Name"
        className="lg:col-span-3"
        href="name-input"
        text="Type the English name and the Nepali is written beside it."
        value={`{ en: "${fullName.en}", ne: "${fullName.ne}" }`}
      >
        <NepaliNameInput
          locale={locale}
          value={fullName}
          onValueChange={setFullName}
          autoComplete="off"
          className="[&_[data-slot=input-group]]:h-11 [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:bg-card"
        />
      </FieldCard>
      <FieldCard
        title="Display"
        className="md:col-span-2 lg:col-span-6"
        href="display"
        text="BS dates, times that keep up with the clock, and lakh and crore, for tables."
      >
        <DisplayDemo locale={locale} />
      </FieldCard>
    </div>
  )
}
