"use client"

import * as React from "react"
import Link from "next/link"
import { differenceInCalendarDays } from "date-fns"
import type { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { convertADToBS } from "@/registry/nepali/lib/nepali-date"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import {
  NepaliDatePicker,
  NepaliDateRangePicker,
} from "@/registry/nepali/ui/nepali-date-picker"

/** Makes a picker look like a line on a form, filled in with a pen. */
const LINE =
  "h-11 w-full rounded-none border-0 border-b-2 border-dotted border-foreground/45 bg-transparent px-1 font-hand text-lg text-primary shadow-none hover:bg-primary/10 dark:border-foreground/45 dark:bg-transparent dark:hover:bg-primary/10"

function Pin({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute -top-2 left-1/2 z-10 size-5 rounded-full bg-saturday shadow-[inset_-3px_-3px_0_rgb(0_0_0/0.2),inset_3px_3px_0_rgb(255_255_255/0.35),2px_5px_4px_rgb(0_0_0/0.3)]",
        className
      )}
    />
  )
}

function Paper({
  className,
  pin,
  example,
  children,
  wrapper,
}: {
  className?: string
  wrapper?: string
  pin?: string
  /** Section of the examples page with this picker's code. */
  example: { id: string; label: string }
  children: React.ReactNode
}) {
  return (
    <li className={cn("flex flex-col", wrapper)}>
      <div className="relative flex-1">
        <Pin className={pin} />
        <div
          className={cn(
            "h-full p-5 shadow-[0_14px_22px_-10px_rgb(9_38_34/0.45)] sm:p-7",
            className
          )}
        >
          {children}
        </div>
      </div>
      <Link
        href={`/docs/examples#${example.id}`}
        className="mt-4 self-start rounded-sm font-semibold underline decoration-2 underline-offset-4 outline-none hover:text-saturday focus-visible:ring-2 focus-visible:ring-ring"
      >
        {example.label}
      </Link>
    </li>
  )
}

function Filled({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <p className="text-sm">{label}</p>
      <p className="border-b-2 border-dotted border-foreground/45 px-1 pt-1.5 font-hand text-lg text-primary">
        {children}
      </p>
    </div>
  )
}

function BusTicket() {
  return (
    <Paper
      example={{ id: "date-picker", label: "Code for one date" }}
      wrapper="lg:col-span-7 lg:-rotate-1"
      className="bg-ticket [mask:radial-gradient(circle_0.6rem_at_0_50%,transparent_98%,black)_left/51%_1.9rem_repeat-y,radial-gradient(circle_0.6rem_at_100%_50%,transparent_98%,black)_right/51%_1.9rem_repeat-y]"
    >
      <div className="flex items-center gap-5 px-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="font-poster text-2xl">Bus ticket</h3>
            <p className="text-sm">Day bus, leaves 7:00 am</p>
          </div>
          <p className="mt-3 flex items-center gap-3 text-xl font-bold sm:text-2xl">
            काठमाडौं
            <span
              aria-label="to"
              className="h-0 flex-1 border-t-2 border-dashed border-foreground/50"
            />
            पोखरा
          </p>
          <div className="mt-5">
            <Filled label="Passenger">Sunita Gurung</Filled>
          </div>
          <label htmlFor="ticket-date" className="mt-4 block text-sm">
            Travel date
          </label>
          <NepaliDatePicker id="ticket-date" className={LINE} />
        </div>
        <div className="hidden self-stretch border-l-2 border-dashed border-foreground/40 pl-5 text-center sm:flex sm:flex-col sm:justify-center">
          <p className="text-sm">Seat</p>
          <p className="font-poster text-5xl leading-none text-saturday">A4</p>
        </div>
      </div>
    </Paper>
  )
}

function SchoolForm() {
  const [birthday, setBirthday] = React.useState<Date>()
  const born = birthday && convertADToBS(birthday)
  const today = convertADToBS(new Date())
  const age =
    born && today
      ? today.year -
        born.year -
        (today.month * 32 + today.day < born.month * 32 + born.day ? 1 : 0)
      : undefined

  return (
    <Paper
      example={{ id: "date-of-birth", label: "Code for date of birth" }}
      wrapper="lg:col-span-5 lg:rotate-1"
      className="bg-card"
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-poster text-2xl leading-tight">
          School admission form
        </h3>
        <div
          aria-hidden
          className="flex h-20 w-16 shrink-0 items-center justify-center border-2 border-dashed border-foreground/40 text-center text-xs leading-tight text-muted-foreground"
        >
          Paste photo here
        </div>
      </div>
      <div className="mt-2 space-y-4">
        <Filled label="Student’s name">Asmita Rai</Filled>
        <div>
          <label htmlFor="school-dob" className="text-sm">
            Date of birth
          </label>
          <NepaliDatePicker
            id="school-dob"
            captionLayout="dropdown"
            value={birthday}
            onValueChange={setBirthday}
            disabled={(date) => date > new Date()}
            className={LINE}
          />
        </div>
        <p
          aria-live="polite"
          className="min-h-6 font-hand text-lg text-primary"
        >
          {age !== undefined && (age === 1 ? "1 year old" : `${age} years old`)}
        </p>
      </div>
    </Paper>
  )
}

function LeaveLetter() {
  const [range, setRange] = React.useState<DateRange>()
  const days =
    range?.from && range.to
      ? differenceInCalendarDays(range.to, range.from) + 1
      : 0

  return (
    <Paper
      example={{ id: "range", label: "Code for a range" }}
      wrapper="lg:col-span-7 lg:rotate-[0.6deg]"
      className="flex flex-col bg-card"
      pin="left-[12%]"
    >
      <h3 className="font-poster text-2xl">Leave application</h3>
      <p className="mt-3 max-w-prose text-lg leading-relaxed">
        Dear sir or madam, I am going home for a wedding and request leave on
        these dates:
      </p>
      <label htmlFor="leave-dates" className="sr-only">
        Leave dates
      </label>
      <NepaliDateRangePicker
        id="leave-dates"
        value={range}
        onValueChange={setRange}
        className={LINE}
      />
      <div className="mt-auto flex flex-wrap items-end pt-5 justify-between gap-3">
        <p aria-live="polite" className="text-lg">
          Total:{" "}
          <span className="font-hand text-xl text-primary">
            {days === 0 ? "…" : days === 1 ? "1 day" : `${days} days`}
          </span>
        </p>
        <p className="text-right text-sm">
          <span className="block -rotate-3 font-hand text-2xl text-primary">
            Bikash
          </span>
          Signature
        </p>
      </div>
    </Paper>
  )
}

const ITEMS = [
  ["Rice, 1 sack", "2,150"],
  ["Mustard oil, 2 L", "640"],
  ["Tea, 500 g", "310"],
]

function ShopBill() {
  return (
    <Paper
      example={{ id: "input", label: "Code for a typed date" }}
      wrapper="lg:col-span-5 lg:-rotate-[0.8deg]"
      className="bg-carbon"
      pin="left-[80%]"
    >
      <div className="flex items-baseline justify-between">
        <h3 className="font-poster text-2xl">Shop bill</h3>
        <p className="font-bold text-saturday">No. 1047</p>
      </div>
      <label htmlFor="bill-date" className="mt-2 block text-sm">
        Date, type it or pick it
      </label>
      <NepaliDateInput
        id="bill-date"
        className={cn(
          LINE,
          "[&_input]:px-0 [&_input]:text-lg md:[&_input]:text-lg"
        )}
      />
      <table className="mt-4 w-full font-hand text-lg text-primary">
        <tbody>
          {ITEMS.map(([item, price]) => (
            <tr key={item} className="border-b border-foreground/25">
              <td className="py-1">{item}</td>
              <td className="py-1 text-right tabular-nums">{price}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="pt-2">Total</td>
            <td className="pt-2 text-right tabular-nums">Rs. 3,100</td>
          </tr>
        </tbody>
      </table>
    </Paper>
  )
}

function WeddingCard() {
  return (
    <Paper
      example={{ id: "nepali", label: "Code for Nepali" }}
      wrapper="lg:col-span-12 lg:mx-auto lg:w-[44rem]"
      className="bg-[#a50e28] text-[#ffe2a0] sm:p-4"
    >
      <div className="border-2 border-[#e9b84e] p-1.5">
        <div className="border border-[#e9b84e] px-4 py-7 text-center sm:px-10">
          <p className="text-lg">॥ श्री गणेशाय नमः ॥</p>
          <h3 className="mt-1 font-poster text-5xl leading-tight">शुभ विवाह</h3>
          <label htmlFor="wedding-date" className="mt-3 block text-lg">
            विवाह मिति
          </label>
          <NepaliDatePicker
            id="wedding-date"
            locale="ne"
            className="mx-auto h-12 w-64 [--foreground:#ffe2a0] [--muted-foreground:#ffe2a0] [--saturday:#ffe2a0] rounded-none border-0 border-b-2 border-[#e9b84e] bg-transparent text-xl text-[#ffe2a0] shadow-none hover:bg-white/10 hover:text-[#ffe2a0] data-[empty=true]:text-[#ffe2a0] dark:border-[#e9b84e] dark:bg-transparent dark:hover:bg-white/10"
          />
          <p className="mt-5 text-lg">
            यहाँहरूको उपस्थितिको हार्दिक अनुरोध गर्दछौं।
          </p>
        </div>
      </div>
    </Paper>
  )
}

export function Papers() {
  return (
    <ul className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
      <BusTicket />
      <SchoolForm />
      <LeaveLetter />
      <ShopBill />
      <WeddingCard />
    </ul>
  )
}
