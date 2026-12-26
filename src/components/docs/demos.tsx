"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { addDays, format } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  formatNepaliAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import {
  convertBSToAD,
  formatBSDate,
  fromDevanagariDigits,
  parseBSDate,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-date"
import type { FiscalPeriod } from "@/registry/nepali/lib/nepali-fiscal-year"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import {
  NepaliDatePicker,
  NepaliDateRangePicker,
} from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliFiscalYearPicker } from "@/registry/nepali/ui/nepali-fiscal-year-picker"
import {
  NepaliNameInput,
  type NepaliName,
} from "@/registry/nepali/ui/nepali-name-input"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"
import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"
import { NepaliMapPicker } from "@/registry/nepali/ui/nepali-map-picker"
import {
  NepaliDataTable,
  type NepaliColumn,
} from "@/registry/nepali/ui/nepali-data-table"
import { NepaliWheelPicker } from "@/registry/nepali/ui/nepali-wheel-picker"
import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { useOpened } from "@/components/docs/use-opened"
import { printReceipt } from "@/registry/nepali/lib/nepali-receipt-print"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"
import {
  AwardIcon,
  GraduationCapIcon,
  PrinterIcon,
  RotateCcwIcon,
  UserPlusIcon,
} from "lucide-react"
import { nepaliDateLib } from "@/registry/nepali/lib/nepali-date-lib"
import type { NepaliEvent } from "@/registry/nepali/lib/nepali-events"
import { NepaliEventCalendar } from "@/registry/nepali/ui/nepali-event-calendar"
import { NepaliTimeline } from "@/registry/nepali/ui/nepali-timeline"
import { NepaliActivityGraph } from "@/registry/nepali/ui/nepali-activity-graph"
import { NepaliDateFilter } from "@/registry/nepali/ui/nepali-date-filter"
import {
  NepaliStepForm,
  NepaliSteps,
} from "@/registry/nepali/ui/nepali-form-steps"
import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"
import { NepaliCountdown } from "@/registry/nepali/ui/nepali-countdown"
import { preetiToUnicode } from "@/registry/nepali/lib/nepali-preeti"
import { nepaliSlug } from "@/registry/nepali/lib/nepali-slug"
import { Textarea } from "@/components/ui/textarea"

// These pages are prerendered, so an inline calendar would highlight the day
// of the build. Render it in the browser only.
const NepaliCalendar = dynamic(
  () =>
    import("@/registry/nepali/ui/nepali-calendar").then(
      (module) => module.NepaliCalendar
    ),
  { ssr: false, loading: () => <div className="h-[370px]" /> }
)

export function CalendarDemo({ locale }: { locale?: "en" | "ne" }) {
  const [date, setDate] = React.useState<Date | undefined>(() => new Date())
  return (
    <NepaliCalendar
      mode="single"
      selected={date}
      onSelect={setDate}
      locale={locale}
      captionLayout="dropdown"
    />
  )
}

export function DatePickerDemo() {
  const [date, setDate] = React.useState<Date>()
  return (
    <div className="flex flex-col gap-2">
      <NepaliDatePicker value={date} onValueChange={setDate} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {date
          ? `Your code gets ${format(date, "d MMMM yyyy")}.`
          : "No date picked yet."}
      </p>
    </div>
  )
}

export function RangeDemo() {
  const [range, setRange] = React.useState<DateRange>()
  return <NepaliDateRangePicker value={range} onValueChange={setRange} />
}

export function ShortcutsDemo() {
  return (
    <NepaliDateRangePicker shortcuts disabled={(date) => date > new Date()} />
  )
}

export function FiscalYearDemo() {
  const [period, setPeriod] = React.useState<FiscalPeriod>()
  return (
    <div className="flex flex-col gap-2">
      <NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {period
          ? `Your code gets ${format(period.from, "d MMMM yyyy")} to ${format(period.to, "d MMMM yyyy")}.`
          : "No period picked yet."}
      </p>
    </div>
  )
}

export function AddressDemo() {
  const [address, setAddress] = React.useState<NepaliAddress>({})
  return (
    <div className="w-full max-w-lg space-y-4">
      <NepaliAddressPicker value={address} onValueChange={setAddress} />
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {formatNepaliAddress(address) || "No address picked yet."}
      </p>
    </div>
  )
}

export function AmountDemo() {
  const [amount, setAmount] = React.useState<number | undefined>(1250000)
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="loan-amount">Loan amount</FieldLabel>
      <NepaliAmountInput
        id="loan-amount"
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

export function PhoneDemo() {
  const [phone, setPhone] = React.useState<string>()
  return (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="mobile">Mobile number</FieldLabel>
      <NepaliPhoneInput id="mobile" value={phone} onValueChange={setPhone} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {phone ? `Your code gets ${phone}.` : "No complete number yet."}
      </p>
    </Field>
  )
}

export function AddressSearchDemo() {
  return (
    <div className="w-full max-w-lg">
      <NepaliAddressPicker search />
    </div>
  )
}

export function TextDemo() {
  const [name, setName] = React.useState("")
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="full-name">Full name in Nepali</FieldLabel>
      <NepaliTextInput
        id="full-name"
        value={name}
        onValueChange={setName}
        placeholder="sita kumari shrestha"
      />
    </Field>
  )
}

export function TextAreaDemo() {
  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="message">सन्देश</FieldLabel>
      <NepaliTextInput id="message" locale="ne" rows={4} />
    </Field>
  )
}

export function DistrictDemo() {
  return (
    <div className="w-full max-w-lg">
      <NepaliAddressPicker smallest="district" locale="ne" />
    </div>
  )
}

export function FiscalYearOnlyDemo() {
  return <NepaliFiscalYearPicker smallest="year" locale="ne" />
}

export function DateOfBirthDemo() {
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="birth-date">Date of birth</FieldLabel>
      <NepaliDatePicker
        id="birth-date"
        captionLayout="dropdown"
        placeholder="Select date"
        className="w-full"
        disabled={(date) => date > new Date()}
      />
    </Field>
  )
}

export function InputDemo() {
  return (
    <Field className="w-56">
      <FieldLabel htmlFor="typed-date">Joining date</FieldLabel>
      <NepaliDateInput id="typed-date" />
    </Field>
  )
}

export function TimeDemo() {
  return (
    <FieldGroup className="max-w-sm flex-row">
      <Field>
        <FieldLabel htmlFor="time-demo-date">Date</FieldLabel>
        <NepaliDatePicker id="time-demo-date" className="w-full" />
      </Field>
      <Field className="w-32">
        <FieldLabel htmlFor="time-demo-time">Time</FieldLabel>
        <Input
          type="time"
          id="time-demo-time"
          defaultValue="10:30"
          className="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden"
        />
      </Field>
    </FieldGroup>
  )
}

export function NepaliDemo() {
  return <NepaliDatePicker locale="ne" captionLayout="dropdown" />
}

const YEAR_START = convertBSToAD({ year: 2083, month: 0, day: 1 })!
const YEAR_END = convertBSToAD({ year: 2083, month: 11, day: 30 })!

export function LimitsDemo() {
  return (
    <NepaliDatePicker
      startMonth={YEAR_START}
      endMonth={YEAR_END}
      disabled={[
        { before: YEAR_START },
        { after: YEAR_END },
        { dayOfWeek: [6] },
      ]}
    />
  )
}

const STUDENTS = [
  { value: "101", label: "सीता श्रेष्ठ", description: "कक्षा ५, रोल नं. १" },
  { value: "102", label: "राम बहादुर थापा", description: "कक्षा ५, रोल नं. २" },
  { value: "103", label: "अनिता श्रेष्ठ", description: "कक्षा ६, रोल नं. ४" },
  { value: "104", label: "दीपक लिम्बू", description: "कक्षा ६, रोल नं. ७" },
  { value: "105", label: "पूजा पौडेल", description: "कक्षा ७, रोल नं. ३" },
  { value: "106", label: "कृष्ण खतिवडा", description: "कक्षा ७, रोल नं. ९" },
  { value: "107", label: "फूलमाया तामाङ", description: "कक्षा ८, रोल नं. ५" },
  { value: "108", label: "विष्णु क्षेत्री", description: "कक्षा ८, रोल नं. ६" },
]

export function SearchDemo() {
  const [student, setStudent] = React.useState<string>()
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="student">Student</FieldLabel>
      <NepaliSearch
        id="student"
        options={STUDENTS}
        value={student}
        onValueChange={setStudent}
        placeholder="Try “shrestha” or “pooja”"
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {student ? `Your code gets "${student}".` : "No student picked yet."}
      </p>
    </Field>
  )
}

const PRODUCTS = [
  { value: "rice", label: "चामल", description: "रु. २,१५० प्रति बोरा", keywords: ["rice"] },
  { value: "lentils", label: "मुसुरो दाल", description: "रु. १८५ प्रति के.जी.", keywords: ["lentils", "daal"] },
  { value: "oil", label: "तोरीको तेल", description: "रु. ३२० प्रति लिटर", keywords: ["mustard oil"] },
  { value: "salt", label: "नुन", description: "रु. ३० प्रति पाकेट", keywords: ["salt"] },
  { value: "tea", label: "चियापत्ती", description: "सकियो", keywords: ["tea"], disabled: true },
]

export function ProductSearchDemo() {
  return (
    <Field className="max-w-sm">
      <FieldLabel htmlFor="product">सामान</FieldLabel>
      <NepaliSearch id="product" locale="ne" options={PRODUCTS} />
    </Field>
  )
}

export function NameDemo() {
  const [name, setName] = React.useState<NepaliName>({ en: "", ne: "" })
  return (
    <div className="w-full max-w-lg space-y-14">
      <NepaliNameInput
        value={name}
        onValueChange={setName}
        placeholders={{ en: "Sita Shrestha", ne: "सीता श्रेष्ठ" }}
        autoComplete="off"
      />
      <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
        {name.en || name.ne
          ? `Your code gets { en: "${name.en}", ne: "${name.ne}" }.`
          : "No name yet."}
      </p>
    </div>
  )
}

export function FatherNameDemo() {
  return (
    <div className="w-full max-w-lg">
      <NepaliNameInput
        locale="ne"
        name="father"
        labels={{ en: "बुबाको नाम (अङ्ग्रेजीमा)", ne: "बुबाको नाम (नेपालीमा)" }}
        autoComplete="off"
      />
    </div>
  )
}

const PEOPLE = ["सीता श्रेष्ठ", "श्रेष्ठ", "क्षेत्री", "ज्ञवाली", "त्रिपाठी", "Himanchal Khatiwada"]

export function AvatarDemo() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-5">
      {PEOPLE.map((name) => (
        <li key={name} className="flex w-20 flex-col items-center gap-2">
          <NepaliAvatar name={name} className="size-14" />
          <span aria-hidden className="text-center text-sm leading-tight">
            {name}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function AvatarStackDemo() {
  return (
    <div className="flex items-center -space-x-2">
      {PEOPLE.slice(0, 5).map((name) => (
        <NepaliAvatar key={name} name={name} className="ring-2 ring-card" />
      ))}
    </div>
  )
}

export function MapDemo() {
  const [address, setAddress] = React.useState<NepaliAddress>({})
  return (
    <div className="w-full space-y-6">
      <NepaliMapPicker value={address} onValueChange={setAddress} />
      <NepaliAddressPicker
        smallest="district"
        value={address}
        onValueChange={setAddress}
      />
    </div>
  )
}

export function ProvinceMapDemo() {
  return <NepaliMapPicker smallest="province" locale="ne" />
}

interface Student {
  id: number
  name: string
  joined: string
  village: string
  fee: number | null
}

const ROLL: Student[] = [
  { id: 1, name: "सीता श्रेष्ठ", joined: "2026-04-14", village: "भक्तपुर", fee: 12500 },
  { id: 2, name: "ज्ञानु राई", joined: "2025-04-20", village: "धरान", fee: 8750.5 },
  { id: 3, name: "राम बहादुर थापा", joined: "2024-05-02", village: "पोखरा", fee: 125000 },
  { id: 4, name: "क्षितिज अधिकारी", joined: "2026-04-16", village: "बुटवल", fee: null },
  { id: 5, name: "अनिता गुरुङ", joined: "2025-12-01", village: "लमजुङ", fee: 9800 },
  { id: 6, name: "पूजा पौडेल", joined: "2023-04-18", village: "चितवन", fee: 1234567 },
  { id: 7, name: "त्रिलोचन जोशी", joined: "2026-07-17", village: "डोटी", fee: 15000 },
  { id: 8, name: "कमला चौधरी", joined: "2024-04-15", village: "कैलाली", fee: 11200 },
]

const STUDENT_COLUMNS: NepaliColumn<Student>[] = [
  { key: "name", header: "नाम" },
  { key: "village", header: "ठेगाना" },
  { key: "joined", header: "भर्ना मिति", type: "date" },
  { key: "fee", header: "शुल्क (रु.)", type: "amount", total: true },
]

export function TableDemo() {
  return (
    <NepaliDataTable
      caption="विद्यार्थीहरू"
      columns={STUDENT_COLUMNS}
      rows={ROLL}
      search
      pageSize={5}
      defaultSort={{ key: "name", direction: "asc" }}
      locale="ne"
    />
  )
}

/** Birth dates end today, which is only known in the browser. */
export function WheelDemo({ locale = "ne" }: { locale?: "en" | "ne" }) {
  const opened = useOpened()
  return (
    <NepaliWheelPicker
      aria-label={locale === "ne" ? "जन्म मिति" : "Date of birth"}
      startAt={parseBSDate("2060-01-01")!}
      max={opened ? new Date(opened) : undefined}
      locale={locale}
    />
  )
}

export function WheelPopoverDemo() {
  const [date, setDate] = React.useState<Date>()
  return (
    <Popover>
      <PopoverTrigger
        className={cn(buttonVariants({ variant: "outline" }), "min-w-56")}
      >
        {date ? formatBSDate(date) : "Date of birth"}
      </PopoverTrigger>
      <PopoverContent aria-label="Date of birth" className="w-80 p-0">
        <NepaliWheelPicker
          value={date}
          onValueChange={setDate}
          className="border-0"
        />
      </PopoverContent>
    </Popover>
  )
}

const SELLER = {
  name: "श्री गणेश स्टोर्स",
  address: "सूर्यविनायक, भक्तपुर",
  phone: "01-6610000",
  pan: "300000000",
}

function PrintButton({ paper }: { paper?: string }) {
  return (
    <button
      type="button"
      onClick={(event) =>
        printReceipt(
          event.currentTarget
            .closest("[data-receipt-demo]")!
            .querySelector("[data-slot=nepali-receipt]"),
          paper
        )
      }
      className={buttonVariants({ variant: "outline" })}
    >
      <PrinterIcon aria-hidden />
      Print
    </button>
  )
}

export function ReceiptDemo() {
  const [played, setPlayed] = React.useState(0)
  return (
    <div data-receipt-demo className="flex w-full flex-col items-center gap-5">
      <div className="flex gap-2">
        <PrintButton />
        <button
          type="button"
          onClick={() => setPlayed(played + 1)}
          className={buttonVariants({ variant: "outline" })}
        >
          <RotateCcwIcon aria-hidden />
          Play Again
        </button>
      </div>
      <NepaliReceipt
        key={played}
        animated
        locale="ne"
        seller={SELLER}
        number={1024}
        date="2026-12-26"
        customer="सीता श्रेष्ठ"
        items={[
          { name: "बासमती चामल", rate: 1850, quantity: 2, unit: "बोरा", exempt: true },
          { name: "नुहाउने साबुन", rate: 65, quantity: 4, unit: "थान" },
          { name: "प्रेसर कुकर", detail: "५ लिटर", rate: 2400 },
        ]}
        discount="5%"
        vatPercent={13}
        paidBy="नगद"
        received={7000}
        note="धन्यवाद, फेरि भेटौंला।"
      />
    </div>
  )
}

export function TaxInvoiceDemo() {
  return (
    <div data-receipt-demo className="flex w-full flex-col items-center gap-5">
      <PrintButton paper="A4" />
      <NepaliReceipt
        layout="sheet"
        title="कर बीजक"
        locale="ne"
        seller={{ ...SELLER, name: "हिमाल इलेक्ट्रोनिक्स", address: "न्युरोड, काठमाडौँ" }}
        number="०८३/८४-५१२"
        date="2026-12-25"
        issueDate="2026-12-26"
        customer={{
          name: "सगरमाथा माध्यमिक विद्यालय",
          address: "बिर्तामोड-५, झापा",
          pan: "300000001",
        }}
        items={[
          { name: "ल्यापटप", detail: "१४ इन्च, १६ जीबी", hsCode: "8471", rate: 98000, quantity: 5, unit: "थान" },
          { name: "प्रोजेक्टर", detail: "३६०० लुमेन", hsCode: "8528", rate: 62500, quantity: 2, unit: "थान" },
          { name: "जडान र तालिम", rate: 15000 },
        ]}
        discount={10000}
        vatPercent={13}
        paidBy="चेक"
        signature
      />
    </div>
  )
}

export function VatIncludedDemo() {
  return (
    <NepaliReceipt
      seller={{ name: "Himal Café", address: "Lakeside, Pokhara", pan: "300000000" }}
      number={88}
      date="2026-12-26"
      items={[
        { name: "Chicken momo", rate: 250, quantity: 2 },
        { name: "Milk tea", rate: 60, quantity: 3 },
      ]}
      vatPercent={13}
      ratesIncludeVat
      paidBy="eSewa"
      copy={1}
    />
  )
}

/** The month of the page's visitor, with events on fixed days of it. */
function useSampleEvents() {
  const opened = useOpened()
  return React.useMemo(() => {
    const month = nepaliDateLib.startOfMonth!(new Date(opened ?? 0))
    const on = (day: number) => addDays(month, day - 1)
    const events: NepaliEvent[] = [
      { id: 1, title: "त्रैमासिक परीक्षा", from: on(5), to: on(11), description: "कक्षा ६ देखि १०" },
      { id: 2, title: "विद्यालय बिदा", from: on(15), holiday: true },
      { id: 3, title: "अभिभावक भेला", from: new Date(on(18).setHours(11)), color: "oklch(0.6 0.13 165)" },
      { id: 4, title: "शैक्षिक भ्रमण", from: on(19), to: on(20), description: "लुम्बिनी", color: "oklch(0.6 0.13 165)" },
      { id: 5, title: "शुल्क बुझाउने म्याद", from: on(8), color: "oklch(0.6 0.2 320)" },
      { id: 6, title: "पुस्तकालय सप्ताह", from: on(20), to: on(26), color: "oklch(0.7 0.15 75)" },
    ]
    return { month, events: opened ? events : [] }
  }, [opened])
}

export function EventCalendarDemo() {
  const { events } = useSampleEvents()
  return <NepaliEventCalendar events={events} locale="ne" />
}

export function TimelineDemo() {
  return (
    <NepaliTimeline
      locale="ne"
      showGregorian
      className="max-w-sm"
      items={[
        { id: 1, title: "निवेदन दर्ता", date: "2026-12-02", description: "दर्ता नं. २३४" },
        { id: 2, title: "कागजात जाँच", date: "2026-12-14" },
        { id: 3, title: "अन्तर्वार्ता", date: "2026-12-24", status: "current", description: "जिल्ला प्रशासन कार्यालय, भक्तपुर" },
        { id: 4, title: "स्वीकृति", status: "upcoming" },
      ]}
    />
  )
}

export function TimelineGroupDemo() {
  return (
    <NepaliTimeline
      groupBy="year"
      dateFormat="MMMM d"
      className="max-w-sm"
      items={[
        { id: 1, title: "Joined as a trainee", date: "2024-05-02", icon: <UserPlusIcon /> },
        { id: 2, title: "Finished the training", date: "2024-08-20", icon: <GraduationCapIcon /> },
        { id: 3, title: "Promoted to officer", date: "2025-07-17", icon: <AwardIcon /> },
      ]}
    />
  )
}

/** Made-up days, the same for everybody. */
const noise = (day: number) => Math.abs(Math.sin(day * 12.9898) * 43758.5453) % 1

export function ActivityDemo() {
  const opened = useOpened()
  const days = React.useMemo(
    () =>
      Array.from({ length: opened ? 340 : 0 }, (_, back) => {
        const date = addDays(new Date(opened!), -back)
        const isOff = date.getDay() === 6 || noise(back) < 0.25
        return { date, count: isOff ? 0 : Math.ceil(noise(back + 500) * 9) }
      }),
    [opened]
  )
  return (
    <NepaliActivityGraph
      aria-label="पढेको समय"
      days={days}
      formatCount={(count) => `${toDevanagariDigits(count)} घण्टा`}
      locale="ne"
    />
  )
}

const ATTENDANCE = {
  present: { color: "oklch(0.7 0.15 155)", label: "Present" },
  absent: { color: "oklch(0.62 0.21 25)", label: "Absent" },
  leave: { color: "oklch(0.8 0.15 85)", label: "Leave" },
}

export function AttendanceDemo() {
  const opened = useOpened()
  const days = React.useMemo(
    () =>
      Array.from({ length: opened ? 130 : 0 }, (_, back) => {
        const date = addDays(new Date(opened!), -back)
        const chance = noise(back + 7)
        const kind = chance < 0.05 ? "absent" : chance < 0.1 ? "leave" : "present"
        return { date, count: 1, ...ATTENDANCE[kind] }
      }).filter(({ date }) => date.getDay() !== 6),
    [opened]
  )
  return (
    <NepaliActivityGraph
      aria-label="Attendance"
      months={4}
      days={days}
      formatCount={() => "No class"}
      legend={Object.values(ATTENDANCE)}
      className="w-auto"
    />
  )
}

export function DateFilterDemo() {
  const [range, setRange] = React.useState<DateRange>()
  const bills = ROLL.filter(({ joined }) => {
    const date = new Date(`${joined}T00:00`)
    return !range?.from || (date >= range.from && date <= (range.to ?? range.from))
  })
  return (
    <div className="w-full space-y-4">
      <NepaliDateFilter
        value={range}
        onValueChange={setRange}
        presets={["this-month", "this-fiscal-year", "last-fiscal-year"]}
        locale="ne"
      />
      <NepaliDataTable
        caption="भर्ना भएका विद्यार्थी"
        columns={STUDENT_COLUMNS}
        rows={bills}
        emptyText="यो अवधिमा कोही भर्ना भएनन्।"
        locale="ne"
      />
    </div>
  )
}

export function StepFormDemo() {
  const [sent, setSent] = React.useState<string>()
  return (
    <div className="w-full max-w-lg">
      <NepaliStepForm
        locale="ne"
        steps={[
          {
            label: "विद्यार्थी",
            content: (
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="step-name">नाम</FieldLabel>
                  <NepaliTextInput id="step-name" name="student" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="step-dob">जन्म मिति</FieldLabel>
                  <NepaliDateInput id="step-dob" name="dob" locale="ne" required />
                </Field>
              </FieldGroup>
            ),
          },
          {
            label: "अभिभावक",
            content: (
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="step-parent">अभिभावकको नाम</FieldLabel>
                  <NepaliTextInput id="step-parent" name="parent" required />
                </Field>
                <Field>
                  <FieldLabel htmlFor="step-phone">फोन</FieldLabel>
                  <NepaliPhoneInput id="step-phone" name="phone" locale="ne" />
                </Field>
              </FieldGroup>
            ),
          },
          {
            label: "ठेगाना",
            content: <NepaliAddressPicker name="address" smallest="district" locale="ne" />,
          },
        ]}
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("student")).trim())
        }}
      />
      <p role="status" className="mt-4 min-h-6 text-center">
        {sent && `${sent}को फारम पेस भयो।`}
      </p>
    </div>
  )
}

export function StepsDemo() {
  const [step, setStep] = React.useState(1)
  return (
    <NepaliSteps
      current={step}
      onStepChange={setStep}
      steps={[{ label: "Apply" }, { label: "Upload" }, { label: "Pay" }, { label: "Done" }]}
    />
  )
}

export function CodeDemo() {
  const [code, setCode] = React.useState("")
  const isWrong = code.length === 6 && code !== "123456"
  return (
    <div className="space-y-3">
      <NepaliCodeInput
        value={code}
        onValueChange={setCode}
        onResend={() => {}}
        resendAfter={30}
        aria-invalid={isWrong}
        aria-describedby="code-help"
        locale="ne"
      />
      <p id="code-help" role="status" className="text-sm">
        {isWrong
          ? "कोड मिलेन। १२३४५६ प्रयास गर्नुहोस्।"
          : code.length === 6
            ? "धन्यवाद, कोड मिल्यो।"
            : "९८XXXXXX१२ मा पठाइएको कोड लेख्नुहोस्।"}
      </p>
    </div>
  )
}

/** The day that comes after some days, on the clock of the visitor. */
function useInDays(days: number) {
  const opened = useOpened()
  return opened ? format(addDays(new Date(opened), days), "yyyy-MM-dd") : null
}

export function CountdownDemo() {
  const day = useInDays(12)
  return (
    <p className="min-h-8 text-xl">
      {day && <NepaliCountdown until={day} label="SEE सुरु हुन" locale="ne" />}
    </p>
  )
}

export function CountdownBoxesDemo() {
  const day = useInDays(5)
  return (
    <div className="min-h-32">
      {day && (
        <NepaliCountdown
          variant="boxes"
          until={day}
          label="भर्ना बन्द हुन"
          locale="ne"
        />
      )}
    </div>
  )
}

export function PreetiDemo() {
  const [text, setText] = React.useState("g]kfn ;/sf/\nlzIff dGqfno")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="preeti">Text in Preeti</FieldLabel>
        <Textarea
          id="preeti"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="font-mono"
        />
      </Field>
      <div>
        <p className="mb-2 font-medium">Unicode</p>
        <output
          htmlFor="preeti"
          lang="ne"
          className="block min-h-16 rounded-md border bg-card px-3 py-2 text-lg leading-relaxed break-words whitespace-pre-wrap"
        >
          {preetiToUnicode(text)}
        </output>
      </div>
    </FieldGroup>
  )
}

export function SlugDemo() {
  const [title, setTitle] = React.useState("मेरो नाम")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="slug-title">Title</FieldLabel>
        <Input
          id="slug-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>
      <output htmlFor="slug-title" className="font-mono text-sm break-all">
        example.com/blog/
        <strong>{nepaliSlug(title)}</strong>
      </output>
    </FieldGroup>
  )
}

export function DigitsDemo() {
  const [text, setText] = React.useState("वडा 12, फोन 9841234567")
  return (
    <FieldGroup className="max-w-lg">
      <Field>
        <FieldLabel htmlFor="digits">Text with numbers</FieldLabel>
        <Input
          id="digits"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </Field>
      <output htmlFor="digits" className="space-y-1 break-words">
        <span className="block">{toDevanagariDigits(text)}</span>
        <span className="block">{fromDevanagariDigits(text)}</span>
      </output>
    </FieldGroup>
  )
}
