"use client"

import * as React from "react"

import { useStep } from "@/components/scenes/use-step"
import { cn } from "@/lib/utils"
import {
  formatShortAddress,
  MUNICIPALITIES,
  DISTRICTS,
  PROVINCES,
} from "@/registry/nepali/lib/nepali-address"
import {
  amountInWords,
  formatAmount,
  formatCompactAmount,
  groupDigits,
} from "@/registry/nepali/lib/nepali-amount"
import {
  BS_MONTHS,
  convertBSToAD,
  formatBSDate,
  toDevanagariDigits,
} from "@/registry/nepali/lib/nepali-date"
import { formatPhone } from "@/registry/nepali/lib/nepali-phone"
import { formatRelativeTime } from "@/registry/nepali/lib/nepali-relative-time"
import { searchNepali } from "@/registry/nepali/lib/nepali-search"
import { suggestWords, toNepaliText } from "@/registry/nepali/lib/nepali-text"
import { getInitials } from "@/registry/nepali/lib/nepali-initials"
import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  PROVINCE_SHAPES,
} from "@/registry/nepali/lib/nepali-map-data"
import { sortNepali } from "@/registry/nepali/lib/nepali-sort"
import { preetiToUnicode } from "@/registry/nepali/lib/nepali-preeti"

/*
 * Short films of the fields, drawn with the functions of the library itself.
 * Sizes are in em, which a stage ties to its own width, so a scene looks the
 * same on a card and across the page. Keep them within 21em by 12em.
 */

interface Timing {
  steps: number
  /** Of one step, and of the last one. */
  ms: number
  hold: number
}

type SceneProps = { step: number }

/** The headline bar. Everything on a stage hangs from it. */
function Hang({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <>
      <div className="absolute inset-x-0 top-[1.5em] z-10 h-[0.4em] bg-current" />
      <div
        className={cn(
          "absolute inset-x-0 top-[1.9em] bottom-0 flex flex-col items-center overflow-hidden",
          className
        )}
      >
        {children}
      </div>
    </>
  )
}

/** A white piece that hangs from the bar. */
const PAPER = "rounded-b-[0.6em] bg-card text-card-foreground"

const Caret = () => (
  <span className="scene-caret ml-[0.06em] inline-block h-[1em] w-[0.07em] translate-y-[0.14em] bg-current" />
)

/** Fades and slides in, by transition, once `when` is true. */
function Appear({
  when,
  className,
  children,
}: {
  when: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none",
        when ? "opacity-100" : "translate-y-[-0.6em] opacity-0",
        className
      )}
    >
      {children}
    </div>
  )
}

const PHRASE = "mero naam sita ho "
const WORDS = PHRASE.trim().split(" ")

function TextScene({ step }: SceneProps) {
  const typed = PHRASE.slice(0, step)
  const ended = typed.split(" ").length - 1
  const word = typed.split(" ").at(-1)!
  return (
    <div className="absolute inset-0 flex flex-col items-center">
      <p
        lang="ne"
        className="mt-[0.85em] text-[3.3em] leading-none font-bold whitespace-pre"
      >
        {/* The bar of the letters, carried on to both edges. */}
        <span className="relative inline-block h-0 w-0">
          <span className="absolute bottom-[0.535em] left-[-40em] h-[0.113em] w-[80em] bg-current" />
        </span>
        {WORDS.map((roman, i) => (
          <span
            key={roman}
            className={cn(
              "inline-block transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
              i < ended ? "opacity-100" : "translate-y-[0.25em] opacity-0"
            )}
          >
            {toNepaliText(roman)}
            {i < WORDS.length - 1 && " "}
          </span>
        ))}
      </p>
      <p className="mt-[1.1em] text-[1.5em] leading-none font-medium whitespace-pre">
        {typed}
        <Caret />
      </p>
      <div lang="ne" className="mt-[1.1em] flex h-[1.9em] gap-[0.35em]">
        {word &&
          suggestWords(word, { limit: 3 }).map((choice, i) => (
            <span
              key={choice}
              className={cn(
                "flex items-center rounded-[0.35em] px-[0.6em] pt-[0.15em]",
                i === 0 ? "bg-card text-card-foreground" : "bg-current/15"
              )}
            >
              <span className={i === 0 ? "" : "text-stage-ink"}>{choice}</span>
            </span>
          ))}
      </div>
    </div>
  )
}

const TYPED_DATE = "20550412"

function DateInputScene({ step }: SceneProps) {
  const digits = TYPED_DATE.slice(0, step)
  const text = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6)]
    .filter((part, i) => part || (i > 0 && digits.length === [0, 4, 6][i]))
    .join("-")
  const date = convertBSToAD({ year: 2055, month: 3, day: 12 })!
  return (
    <Hang>
      <div
        className={cn(
          PAPER,
          "flex h-[4.6em] w-[17em] items-center justify-center pt-[0.4em]"
        )}
      >
        <span className="text-[2.5em] leading-none font-semibold tabular-nums">
          {toDevanagariDigits(text)}
          <Caret />
        </span>
      </div>
      <Appear when={step > TYPED_DATE.length} className="mt-[1.4em] text-center">
        <p lang="ne" className="text-[1.25em] leading-tight font-medium">
          {formatBSDate(date, "PPPP", "ne")}
        </p>
        <p className="mt-[0.3em] opacity-85">
          {date.toLocaleDateString("en-US", { dateStyle: "long" })}
        </p>
      </Appear>
    </Hang>
  )
}

/** The loop people draw around a date, as in the calendar itself. */
function Ring() {
  return (
    <svg
      viewBox="0 0 46 40"
      fill="none"
      className="absolute inset-0 m-auto h-[1.8em] text-primary"
    >
      <path
        d="M36 4C24-1 5 5 3 19c-2 13 12 19 24 17 12-1 18-10 16-19C41 7 28 2 11 9"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={1}
        className="transition-[stroke-dashoffset] duration-500 ease-out [stroke-dashoffset:0] motion-reduce:transition-none starting:[stroke-dashoffset:1]"
      />
    </svg>
  )
}

const POUSH = convertBSToAD({ year: 2083, month: 8, day: 1 })!
const BEFORE = POUSH.getDay()

/** Poush 2083, with some days ringed and those between them tinted. */
function Month({ rings, tint }: { rings: number[]; tint?: [number, number] }) {
  return (
    <div lang="ne" className={cn(PAPER, "w-[17em] px-[0.9em] pt-[0.7em] pb-[0.8em]")}>
      <p className="mb-[0.35em] text-[1.15em] leading-none font-semibold">
        {formatBSDate(POUSH, "LLLL yyyy", "ne")}
      </p>
      <div className="grid grid-cols-7 border-t border-l">
        {Array.from({ length: 35 }, (_, i) => {
          const day = i - BEFORE + 1
          const isShown = day > 0 && day <= 30
          return (
            <span
              key={i}
              className={cn(
                "relative flex h-[1.65em] items-center justify-center border-r border-b pt-[0.15em] leading-none transition-colors duration-200 motion-reduce:transition-none",
                i % 7 === 6 && "text-saturday",
                tint && day >= tint[0] && day <= tint[1] && "bg-primary/15"
              )}
            >
              {isShown && toDevanagariDigits(String(day))}
              {rings.includes(day) && <Ring />}
            </span>
          )
        })}
      </div>
    </div>
  )
}

function DatePickerScene({ step }: SceneProps) {
  const last = 5 + Math.max(0, step - 2)
  return (
    <Hang>
      <Month
        rings={step === 0 ? [] : step < 9 ? [5] : [5, 12]}
        tint={step > 1 ? [5, Math.min(12, last)] : undefined}
      />
    </Hang>
  )
}

const VISITS = [4, 15, 23, 11]

function CalendarScene({ step }: SceneProps) {
  const day = VISITS[step]
  const date = convertBSToAD({ year: 2083, month: 8, day })!
  return (
    <Hang className="flex-row justify-center gap-[1em]">
      <div className="self-start">
        <Month rings={[day]} />
      </div>
      <div className="w-[4em] self-center">
        <p lang="ne" className="text-[3em] leading-none font-bold">
          {toDevanagariDigits(String(day))}
        </p>
        <p className="mt-[0.2em] leading-tight opacity-85">
          {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </p>
      </div>
    </Hang>
  )
}

const FISCAL_MONTHS = Array.from({ length: 12 }, (_, i) =>
  formatBSDate(
    convertBSToAD({ year: i < 9 ? 2083 : 2084, month: (i + 3) % 12, day: 1 }),
    "LLL"
  )
)

function FiscalScene({ step }: SceneProps) {
  return (
    <Hang>
      <div className="flex gap-[0.2em]">
        {FISCAL_MONTHS.map((month, i) => (
          <span
            key={month}
            style={{ marginRight: i % 3 === 2 && i < 11 ? "0.45em" : 0 }}
            className={cn(
              PAPER,
              "flex h-[5.4em] w-[1.42em] items-end justify-center rounded-b-[0.3em] pb-[0.8em] transition-transform duration-500 ease-out motion-reduce:transition-none",
              i >= step && "-translate-y-full"
            )}
          >
            <span className="rotate-180 text-[0.8em] leading-none font-medium [writing-mode:vertical-rl]">
              {month}
            </span>
          </span>
        ))}
      </div>
      <Appear when={step > 12} className="mt-[1.1em]">
        <p lang="ne" className="text-[2em] leading-none font-bold">
          आ.व. २०८३/८४
        </p>
      </Appear>
    </Hang>
  )
}

const HOME = { province: 1, district: 4, municipality: 28, ward: 5 }
const LEVELS = [
  PROVINCES.find(({ id }) => id === HOME.province)!.name.ne,
  DISTRICTS.find(({ id }) => id === HOME.district)!.name.ne,
  MUNICIPALITIES.find(({ id }) => id === HOME.municipality)!.name.ne,
  toDevanagariDigits(String(HOME.ward)),
]
const LEVEL_NAMES = ["प्रदेश", "जिल्ला", "पालिका", "वडा"]

function AddressScene({ step }: SceneProps) {
  return (
    <Hang>
      <div lang="ne" className="flex gap-[0.4em]">
        {LEVELS.map((name, i) => (
          <div
            key={name}
            style={{ height: `${3.6 + i * 0.75}em` }}
            className={cn(
              PAPER,
              "flex w-[4.9em] flex-col justify-end px-[0.6em] pb-[0.5em] transition-transform duration-500 ease-out motion-reduce:transition-none",
              i >= step && "-translate-y-full"
            )}
          >
            <span className="text-[0.75em] leading-tight text-muted-foreground">
              {LEVEL_NAMES[i]}
            </span>
            <span className="text-[1.05em] leading-tight font-semibold whitespace-nowrap">
              {name}
            </span>
          </div>
        ))}
      </div>
      <Appear when={step > 4} className="mt-[1em]">
        <p lang="ne" className="text-[1.75em] leading-none font-bold">
          {formatShortAddress(HOME, "ne")}
        </p>
      </Appear>
    </Hang>
  )
}

const RUPEES = "1234567"

function AmountScene({ step }: SceneProps) {
  const digits = RUPEES.slice(0, Math.max(1, step))
  return (
    <Hang>
      <div
        className={cn(
          PAPER,
          "flex h-[4.8em] w-[17em] items-center justify-center gap-[0.8em] pt-[0.4em]"
        )}
      >
        <span className="text-[1.4em] text-muted-foreground">रु.</span>
        <span className="text-[2.7em] leading-none font-semibold tabular-nums">
          {groupDigits(digits, "ne")}
          <Caret />
        </span>
      </div>
      <p
        lang="ne"
        className="mt-[1em] max-w-[17em] text-center text-[1.2em] leading-snug font-medium text-balance"
      >
        {amountInWords(Number(digits), "ne")}
      </p>
    </Hang>
  )
}

const NUMBER = "9841234567"

function PhoneScene({ step }: SceneProps) {
  const isDone = step > NUMBER.length
  return (
    <Hang>
      <div
        className={cn(
          PAPER,
          "flex h-[4.8em] w-[19em] items-center gap-[0.8em] px-[1.2em] pt-[0.4em]"
        )}
      >
        <span className="rounded-[0.3em] border bg-muted px-[0.4em] pt-[0.3em] pb-[0.1em] text-[1.1em] text-muted-foreground tabular-nums">
          +977
        </span>
        <span className="text-[1.9em] leading-none font-semibold whitespace-nowrap tabular-nums">
          {isDone
            ? formatPhone(`+977${NUMBER}`, { international: true }).slice(5)
            : NUMBER.slice(0, step)}
          <Caret />
        </span>
      </div>
      <Appear when={isDone} className="mt-[1.4em]">
        <p className="font-mono text-[1.15em]">{`"+977${NUMBER}"`}</p>
      </Appear>
    </Hang>
  )
}

const FULL_NAME = "Sita Shrestha"

function NameScene({ step }: SceneProps) {
  const typed = FULL_NAME.slice(0, step)
  return (
    <Hang>
      <div className="flex w-[17em] flex-col gap-[0.9em]">
        <div className={cn(PAPER, "px-[1.2em] pt-[1em] pb-[0.7em]")}>
          <p className="text-[0.85em] text-muted-foreground">English</p>
          <p className="h-[1.2em] text-[1.9em] leading-tight font-semibold whitespace-pre">
            {typed}
            <Caret />
          </p>
        </div>
        <div className="rounded-[0.6em] bg-card px-[1.2em] pt-[0.8em] pb-[0.6em] text-card-foreground">
          <p lang="ne" className="text-[0.85em] text-muted-foreground">
            नेपाली
          </p>
          <p lang="ne" className="h-[1.3em] text-[2.1em] leading-tight font-bold">
            {typed.trim() && toNepaliText(typed.trim().toLowerCase())}
          </p>
        </div>
      </div>
    </Hang>
  )
}

const LOOKED_FOR = "shrestha"
const NAMES = ["सीता श्रेष्ठ", "राम थापा", "अनिता श्रेष्ठ", "दीपक राई"]

function SearchScene({ step }: SceneProps) {
  const query = LOOKED_FOR.slice(0, step)
  const found = searchNepali(
    NAMES.map((label) => ({ value: label, label })),
    query
  ).map(({ label }) => label)
  return (
    <Hang>
      <div className={cn(PAPER, "w-[16em] overflow-hidden")}>
        <p className="border-b px-[0.9em] pt-[0.75em] pb-[0.5em] text-[1.4em] leading-none font-medium">
          {query}
          <Caret />
        </p>
        <div lang="ne" className="px-[0.5em] py-[0.4em]">
          {NAMES.map((name) => (
            <p
              key={name}
              className={cn(
                "grid text-[1.25em] leading-none transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                found.includes(name)
                  ? "grid-rows-[1fr]"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <span className="overflow-hidden">
                <span
                  className={cn(
                    "block rounded-[0.3em] px-[0.6em] pt-[0.45em] pb-[0.25em]",
                    query && name === found[0] && "bg-accent font-medium"
                  )}
                >
                  {name}
                </span>
              </span>
            </p>
          ))}
        </div>
      </div>
    </Hang>
  )
}

const SHOWN: [label: string, text: string][] = [
  ["मिति", formatBSDate(convertBSToAD({ year: 2083, month: 8, day: 8 }), "PPP", "ne")],
  ["तिरेको", formatRelativeTime("2026-12-23", { now: "2026-12-26", locale: "ne" })],
  ["रकम", `रु. ${formatAmount(1234567, "ne")}`],
  ["जम्मा", `रु. ${formatCompactAmount(1234567, "ne")}`],
]

function DisplayScene({ step }: SceneProps) {
  return (
    <Hang>
      <div lang="ne" className={cn(PAPER, "w-[17em] px-[1.2em] pt-[0.7em] pb-[0.5em]")}>
        {SHOWN.map(([label, text], i) => (
          <div
            key={label}
            className="flex h-[2.15em] items-center justify-between not-first:border-t"
          >
            <span className="text-muted-foreground">{label}</span>
            <Appear when={i < step} className="text-[1.3em] leading-none font-semibold">
              {text}
            </Appear>
          </div>
        ))}
      </div>
    </Hang>
  )
}

const FACES = ["श्रेष्ठ", "क्षेत्री", "ज्ञवाली", "त्रिपाठी"]

function AvatarScene({ step }: SceneProps) {
  const name = FACES[Math.min(Math.floor(step / 2), FACES.length - 1)]
  // First what most code shows, and then the whole syllable.
  const isWhole = step % 2 === 1 || step >= FACES.length * 2
  return (
    <Hang>
      <div className={cn(PAPER, "flex w-[17em] items-center gap-[1.1em] px-[1.2em] pt-[1.2em] pb-[1em]")}>
        <NepaliAvatar name={name} className="size-[5.2em]" key={name} />
        <div lang="ne">
          <p className="text-[1.9em] leading-tight font-bold">{name}</p>
          <p className="mt-[0.1em] text-[1.1em] text-muted-foreground">
            <span className={cn("transition-opacity duration-300", isWhole && "line-through opacity-50")}>
              {name[0]}
            </span>
            <span className={cn("ml-[0.6em] font-semibold text-foreground transition-opacity duration-300", !isWhole && "opacity-0")}>
              {getInitials(name)}
            </span>
          </p>
        </div>
      </div>
    </Hang>
  )
}

const JOURNEY = [7, 6, 5, 4, 3, 2, 1]

function MapScene({ step }: SceneProps) {
  const id = JOURNEY[Math.min(step, JOURNEY.length - 1)]
  return (
    <Hang className="justify-center">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="mt-[-0.4em] w-[17em]">
        {PROVINCE_SHAPES.map(([province, , , , path]) => (
          <path
            key={province}
            d={path}
            strokeWidth={8}
            className={cn(
              "stroke-stage transition-[fill] duration-500 motion-reduce:transition-none",
              province === id ? "fill-card" : "fill-current/30"
            )}
          />
        ))}
      </svg>
      <p lang="ne" className="mt-[-1.6em] mb-[0.3em] self-start pl-[1.6em] text-[1.7em] leading-none font-bold">
        {PROVINCES.find((province) => province.id === id)!.name.ne}
      </p>
    </Hang>
  )
}

const ROLL = ["सीता", "ज्ञानु", "कमल", "राम", "अनिता"]
const ROLL_IN_ORDER = sortNepali(ROLL)

function TableScene({ step }: SceneProps) {
  const isSorted = step > 1
  return (
    <Hang>
      <div lang="ne" className={cn(PAPER, "relative h-[9.6em] w-[11em] text-[1.02em]")}>
        <p className="flex items-center gap-[0.4em] px-[0.9em] pt-[0.75em] leading-none opacity-70">
          नाम
          <span
            className={cn(
              "transition-transform duration-500 motion-reduce:transition-none",
              isSorted && "rotate-180"
            )}
          >
            ↑
          </span>
        </p>
        {ROLL.map((name, i) => (
          <p
            key={name}
            style={{
              transform: `translateY(${(isSorted ? ROLL_IN_ORDER.indexOf(name) : i) * 1.5}em)`,
            }}
            className="absolute inset-x-0 top-[1.95em] h-[1.5em] border-t px-[0.9em] pt-[0.32em] leading-none font-semibold transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          >
            {name}
          </p>
        ))}
      </div>
    </Hang>
  )
}

const TURNS = [
  { year: 2052, month: 0, day: 1 },
  { year: 2055, month: 0, day: 1 },
  { year: 2055, month: 3, day: 1 },
  { year: 2055, month: 3, day: 12 },
]

function SceneWheel({ items, at }: { items: readonly string[]; at: number }) {
  return (
    <div className="h-[9em] flex-1 overflow-hidden text-center">
      <div
        style={{ transform: `translateY(${(1.7 - at) * 2.05}em)` }}
        className="transition-transform duration-1000 ease-in-out motion-reduce:transition-none"
      >
        {items.map((item, i) => (
          <p
            key={item}
            className={cn(
              "flex h-[2.05em] items-center justify-center transition-opacity duration-700 motion-reduce:transition-none",
              i === at ? "font-bold" : "opacity-45"
            )}
          >
            <span className={i === at ? "text-[1.25em]" : ""}>{item}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

const NUMBERS = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => toDevanagariDigits(from + i))
const WHEEL_YEARS = NUMBERS(2050, 2058)
const WHEEL_DAYS = NUMBERS(1, 31)

function WheelScene({ step }: SceneProps) {
  const { year, month, day } = TURNS[Math.min(step, TURNS.length - 1)]
  return (
    <Hang>
      <div lang="ne" className={cn(PAPER, "relative flex w-[16em] px-[0.6em]")}>
        <div className="absolute inset-x-[0.6em] top-[3.4em] h-[2.2em] rounded-[0.4em] bg-primary/15" />
        <SceneWheel items={WHEEL_YEARS} at={year - 2050} />
        <SceneWheel items={BS_MONTHS.ne} at={month} />
        <SceneWheel items={WHEEL_DAYS} at={day - 1} />
      </div>
    </Hang>
  )
}

const BOUGHT = [
  ["चामल", 3700],
  ["चिनी", 142.5],
  ["चिया", 420],
] as const

function ReceiptScene({ step }: SceneProps) {
  const total = BOUGHT.reduce((sum, [, amount]) => sum + amount, 0)
  const lines = [
    <p key="date" className="text-center">२०८३ पौष ११</p>,
    ...BOUGHT.map(([name, amount]) => (
      <p key={name} className="flex justify-between">
        <span>{name}</span>
        <span>{formatAmount(amount, "ne")}</span>
      </p>
    )),
    <p key="total" className="flex justify-between border-t border-dashed border-current/40 pt-[0.3em] text-[1.2em] font-bold">
      <span>जम्मा</span>
      <span>{formatAmount(total, "ne")}</span>
    </p>,
  ]
  return (
    <Hang>
      <div
        lang="ne"
        style={{ transform: `translateY(${Math.min(0, step * 1.6 - 9)}em)` }}
        className="h-[9em] w-[14em] space-y-[0.35em] bg-card px-[1em] pt-[0.8em] leading-[1.15] font-medium text-card-foreground transition-transform duration-300 ease-[steps(5)] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/0.7em_100%] motion-reduce:transition-none"
      >
        {lines}
      </div>
    </Hang>
  )
}

/** Row, column, length and name. */
const PLANS = [
  [0, 2, 3, "परीक्षा"],
  [1, 0, 2, "भेला"],
  [1, 4, 2, "भ्रमण"],
  [2, 1, 5, "पुस्तकालय सप्ताह"],
  [3, 3, 1, "बिदा"],
] as const

function EventsScene({ step }: SceneProps) {
  return (
    <Hang>
      <div lang="ne" className={cn(PAPER, "relative w-[18em] px-[0.7em] pt-[0.7em] pb-[0.7em]")}>
        <div className="relative grid grid-cols-7 border-t border-l">
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className={cn(
                "flex h-[2.15em] border-r border-b items-start pt-[0.24em] pl-[0.3em] leading-none",
                (i % 7 === 6 || (i === 24 && step > 4)) && "text-saturday"
              )}
            >
              <span className="text-[0.72em]">{toDevanagariDigits(i + 1)}</span>
            </span>
          ))}
          {PLANS.map(([row, column, length, name], i) => (
            <span
              key={name}
              style={{
                top: `${row * 2.15 + 1.06}em`,
                left: `${(column / 7) * 100}%`,
                width: `${(length / 7) * 100}%`,
              }}
              className="absolute px-[0.12em]"
            >
              <span
                className={cn(
                  "block h-[0.96em] origin-left overflow-hidden rounded-[0.2em] text-stage-ink transition-transform duration-500 ease-out motion-reduce:transition-none",
                  name === "बिदा" ? "bg-saturday text-card" : "bg-stage",
                  i >= step && "scale-x-0"
                )}
              >
                <span className="block pl-[0.35em] text-[0.68em] leading-[1.5]">{name}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </Hang>
  )
}

const PROGRESS = ["दर्ता", "जाँच", "अन्तर्वार्ता", "स्वीकृति"]

function TimelineScene({ step }: SceneProps) {
  const at = Math.min(step, PROGRESS.length)
  return (
    <Hang>
      <div lang="ne" className="relative h-full pt-[0.1em]">
        <div className="absolute top-0 left-[0.48em] h-[9.1em] w-[0.24em] bg-current/25" />
        <div
          style={{ height: `${Math.max(0, at * 2.35 - 0.6)}em` }}
          className="absolute top-0 left-[0.48em] w-[0.24em] bg-current transition-[height] duration-700 ease-out motion-reduce:transition-none"
        />
        {PROGRESS.map((name, i) => (
          <p key={name} className="relative flex h-[2.35em] items-end gap-[0.9em]">
            <span
              className={cn(
                "size-[1.2em] shrink-0 rounded-full border-[0.22em] border-current transition-colors delay-300 duration-300 motion-reduce:transition-none",
                i < at ? "bg-card" : "bg-stage"
              )}
            />
            <span
              className={cn(
                "text-[1.35em] leading-[0.95] font-semibold transition-opacity delay-300 duration-300 motion-reduce:transition-none",
                i >= at && "opacity-50"
              )}
            >
              {name}
            </span>
          </p>
        ))}
      </div>
    </Hang>
  )
}

/** Squares of 16 weeks, with a value from 0 to 4. */
const SQUARES = Array.from({ length: 15 * 7 }, (_, i) =>
  i % 7 === 6 ? 0 : [3, 1, 4, 0, 2, 4, 1, 3, 2, 0, 4, 2, 3][(i * 5 + Math.floor(i / 7)) % 13]
)

function ActivityScene({ step }: SceneProps) {
  return (
    <Hang className="justify-center">
      <div className="mt-[-1.4em]">
        <p lang="ne" className="mb-[0.5em] flex justify-between pr-[1.6em] leading-none font-medium">
          {["असोज", "कार्तिक", "मङ्सिर", "पौष"].map((month) => (
            <span key={month}>{month}</span>
          ))}
        </p>
        <div className="grid grid-flow-col grid-rows-7 gap-[0.2em]">
          {SQUARES.map((value, i) => (
            <span
              key={i}
              style={{ opacity: Math.floor(i / 7) < step ? 0.16 + value * 0.21 : 0.16 }}
              className="size-[0.95em] rounded-[0.22em] bg-current transition-opacity duration-500 motion-reduce:transition-none"
            />
          ))}
        </div>
      </div>
    </Hang>
  )
}

const FILTERS = [
  ["आज", [11, 11]],
  ["यो महिना", [1, 30]],
  ["आर्थिक वर्ष", [0, 31]],
] as const

function FilterScene({ step }: SceneProps) {
  const at = step % FILTERS.length
  const [from, to] = FILTERS[at][1]
  return (
    <Hang className="justify-center">
      <div lang="ne" className="mt-[-1.2em] flex rounded-[0.6em] bg-card p-[0.3em] text-card-foreground">
        {FILTERS.map(([name], i) => (
          <span
            key={name}
            className={cn(
              "rounded-[0.4em] px-[0.8em] pt-[0.55em] pb-[0.4em] text-[1.15em] leading-none font-semibold transition-colors duration-300 motion-reduce:transition-none",
              i === at && "bg-stage text-stage-ink"
            )}
          >
            {name}
          </span>
        ))}
      </div>
      <div className="mt-[1.4em] flex h-[2.6em] w-[19em] items-end gap-[0.18em]">
        {Array.from({ length: 32 }, (_, day) => (
          <span
            key={day}
            style={{ height: `${35 + ((day * 37) % 65)}%` }}
            className={cn(
              "flex-1 rounded-t-[0.12em] bg-current transition-opacity duration-500 motion-reduce:transition-none",
              day < from || day > to ? "opacity-25" : "opacity-100"
            )}
          />
        ))}
      </div>
    </Hang>
  )
}

const STEP_NAMES = ["विद्यार्थी", "अभिभावक", "ठेगाना", "कागजात"]

function StepsScene({ step }: SceneProps) {
  const at = Math.min(step, STEP_NAMES.length)
  return (
    <Hang className="justify-center">
      <div lang="ne" className="relative mt-[-1.4em] flex w-[18em] justify-between">
        <div className="absolute inset-x-[1.5em] top-[1.35em] h-[0.3em] bg-current/25">
          <div
            style={{ transform: `scaleX(${Math.min(1, at / (STEP_NAMES.length - 1))})` }}
            className="h-full origin-left bg-current transition-transform duration-700 ease-out motion-reduce:transition-none"
          />
        </div>
        {STEP_NAMES.map((name, i) => (
          <div key={name} className="relative flex w-[4em] flex-col items-center">
            <span
              className={cn(
                "flex size-[3em] items-center justify-center rounded-full border-[0.25em] border-current transition-colors duration-300 motion-reduce:transition-none",
                i < at ? "bg-card" : "bg-stage"
              )}
            >
              <span
                className={cn(
                  "text-[1.5em] leading-none font-bold",
                  i < at && "text-card-foreground"
                )}
              >
                {i < at ? "✓" : toDevanagariDigits(i + 1)}
              </span>
            </span>
            <span
              className={cn(
                "mt-[0.7em] leading-none font-medium whitespace-nowrap transition-opacity duration-300 motion-reduce:transition-none",
                i > at && "opacity-60"
              )}
            >
              {name}
            </span>
          </div>
        ))}
      </div>
    </Hang>
  )
}

const SENT_CODE = "482913"

function CodeScene({ step }: SceneProps) {
  return (
    <Hang className="justify-center">
      <div className="mt-[-1.4em] flex gap-[0.4em]">
        {[...SENT_CODE].map((digit, i) => (
          <span
            key={i}
            className={cn(
              "flex h-[3.4em] w-[2.6em] items-center justify-center rounded-[0.5em] transition-colors duration-200 motion-reduce:transition-none",
              i < step ? "bg-card text-card-foreground" : "bg-current/25"
            )}
          >
            <span className="text-[1.9em] leading-none font-bold">
              {i < step ? toDevanagariDigits(digit) : i === step && <Caret />}
            </span>
          </span>
        ))}
      </div>
    </Hang>
  )
}

function CountdownScene({ step }: SceneProps) {
  const days = 12 - step
  return (
    <Hang className="justify-center">
      <div lang="ne" className="mt-[-1.4em] flex items-center gap-[1.2em]">
        <div className={cn("relative h-[5.6em] w-[6.4em] overflow-hidden rounded-[0.7em] bg-card text-card-foreground")}>
          {[days + 1, days].map((day, i) => (
            <span
              key={day}
              className={cn(
                "absolute inset-0 flex items-center justify-center pt-[0.8em] transition-[translate] duration-500 ease-in-out motion-reduce:transition-none",
                i === 0 ? "translate-y-full" : "starting:-translate-y-full"
              )}
            >
              <span className="text-[3.6em] leading-none font-bold tabular-nums">
                {toDevanagariDigits(day)}
              </span>
            </span>
          ))}
        </div>
        <p className="text-[1.6em] leading-[1.35] font-semibold">
          दिन
          <br />
          बाँकी
        </p>
      </div>
    </Hang>
  )
}

const OLD_TEXTS = ["g]kfn", "gd:t]", "ljBfno", "lzIff"]

function PreetiScene({ step }: SceneProps) {
  const text = OLD_TEXTS[Math.floor(step / 2) % OLD_TEXTS.length]
  const isTurned = step % 2 === 1
  return (
    <Hang className="justify-center">
      <div className="mt-[-1.4em] grid h-[6em] w-[17em] place-items-center overflow-hidden rounded-[0.7em] bg-card text-card-foreground">
        <span
          className={cn(
            "col-start-1 row-start-1 font-mono text-[2.6em] leading-none transition-[opacity,translate] duration-500 motion-reduce:transition-none",
            isTurned && "-translate-y-[1em] opacity-0"
          )}
        >
          {text}
        </span>
        <span
          lang="ne"
          className={cn(
            "col-start-1 row-start-1 pt-[0.15em] text-[3.2em] leading-none font-bold transition-[opacity,translate] duration-500 motion-reduce:transition-none",
            !isTurned && "translate-y-[0.8em] opacity-0"
          )}
        >
          {preetiToUnicode(text)}
        </span>
      </div>
    </Hang>
  )
}

const ANSWERS = [
  ["नाम", toNepaliText("sita shrestha")],
  ["जन्म मिति", "२०५५-०४-१२"],
  ["मोबाइल", "९८४-१२३४५६७"],
  ["ठेगाना", formatShortAddress(HOME, "ne")],
]

function FormScene({ step }: SceneProps) {
  return (
    <Hang>
      <div
        lang="ne"
        className={cn(PAPER, "grid w-[20em] grid-cols-2 gap-[0.8em] p-[1.1em]")}
      >
        {ANSWERS.map(([label, answer], i) => (
          <div key={label}>
            <p className="mb-[0.25em] text-[0.85em] leading-tight font-medium">
              {label}
            </p>
            <div
              className={cn(
                "flex h-[2.1em] items-center rounded-[0.4em] border px-[0.6em] pt-[0.15em] whitespace-nowrap transition-colors duration-300",
                i === step ? "border-primary" : "border-input"
              )}
            >
              <Appear when={i < step}>{answer}</Appear>
            </div>
          </div>
        ))}
        <p
          className={cn(
            "col-span-2 flex h-[2.2em] items-center justify-center rounded-[0.4em] bg-primary pt-[0.15em] font-medium text-primary-foreground transition-opacity duration-300",
            step < 5 && "opacity-40"
          )}
        >
          पठाउनुहोस्
        </p>
      </div>
    </Hang>
  )
}

function FunctionsScene({ step }: SceneProps) {
  const date = convertBSToAD({ year: 2083, month: 8, day: 4 + step })!
  const pad = (n: number) => String(n).padStart(2, "0")
  return (
    <Hang>
      <div className={cn(PAPER, "w-[17em] px-[1.2em] pt-[1.1em] pb-[0.9em]")}>
        {[
          ["BS", formatBSDate(date, "yyyy-MM-dd")],
          [
            "AD",
            `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
          ],
        ].map(([era, text]) => (
          <p
            key={era}
            className="flex items-baseline justify-between not-first:mt-[0.5em] not-first:border-t not-first:pt-[0.7em]"
          >
            <span className="text-[1.1em] text-muted-foreground">{era}</span>
            <span className="text-[2.1em] leading-none font-semibold tabular-nums">
              {text}
            </span>
          </p>
        ))}
      </div>
    </Hang>
  )
}

const scene = (
  Picture: React.ComponentType<SceneProps>,
  steps: number,
  ms: number,
  hold = 2200
) => ({ Picture, timing: { steps, ms, hold } satisfies Timing })

/** By the slug of the page each belongs to. */
export const SCENES = {
  "text-input": scene(TextScene, PHRASE.length + 1, 150),
  "date-picker": scene(DatePickerScene, 10, 260),
  "address-picker": scene(AddressScene, 6, 550),
  "amount-input": scene(AmountScene, RUPEES.length + 1, 420),
  "fiscal-year-picker": scene(FiscalScene, 14, 150),
  "date-input": scene(DateInputScene, TYPED_DATE.length + 2, 260),
  "phone-input": scene(PhoneScene, NUMBER.length + 2, 200),
  "name-input": scene(NameScene, FULL_NAME.length + 1, 200),
  search: scene(SearchScene, LOOKED_FOR.length + 1, 240),
  display: scene(DisplayScene, SHOWN.length + 1, 600),
  avatar: scene(AvatarScene, FACES.length * 2, 800),
  "map-picker": scene(MapScene, JOURNEY.length, 650),
  "data-table": scene(TableScene, 4, 900),
  "wheel-picker": scene(WheelScene, 6, 1100),
  receipt: scene(ReceiptScene, 7, 420),
  "event-calendar": scene(EventsScene, 7, 550),
  timeline: scene(TimelineScene, 6, 800),
  "activity-graph": scene(ActivityScene, 17, 160),
  "date-filter": scene(FilterScene, 5, 1200),
  "form-steps": scene(StepsScene, 6, 850),
  "code-input": scene(CodeScene, 7, 380),
  countdown: scene(CountdownScene, 6, 1000),
  "text-functions": scene(PreetiScene, 8, 900),
  calendar: scene(CalendarScene, VISITS.length, 1300),
  "application-form": scene(FormScene, 6, 650),
  "date-functions": scene(FunctionsScene, 8, 450),
}

export type SceneName = keyof typeof SCENES

export const isScene = (name: string): name is SceneName =>
  Object.hasOwn(SCENES, name)

export const duration = (name: SceneName) => {
  const { steps, ms, hold } = SCENES[name].timing
  return (steps - 1) * ms + hold
}

/**
 * One film on its coloured stage. Decoration: whatever it shows is also said in
 * words next to it. Change its key to start it over.
 */
export function Scene({
  name,
  playing,
  from,
  onEnd,
  wide,
  className,
}: {
  name: SceneName
  playing: boolean
  from?: number
  onEnd?: () => void
  /** Across the page instead of on a card. */
  wide?: boolean
  className?: string
}) {
  const { Picture, timing } = SCENES[name]
  const step = useStep(timing, playing, from, onEnd)
  return (
    <div
      aria-hidden
      data-playing={playing}
      className={cn(
        "stage @container relative overflow-hidden bg-stage text-stage-ink select-none",
        wide ? "aspect-[16/11] sm:aspect-[16/7]" : "aspect-[16/10]",
        className
      )}
    >
      <div
        className={cn(
          "absolute inset-0 text-[4.2cqi]",
          wide && "sm:text-[3cqi]"
        )}
      >
        <Picture step={step} />
      </div>
    </div>
  )
}
