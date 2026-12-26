# Nepali UI

Components for Nepal, for [shadcn/ui](https://ui.shadcn.com): Bikram Sambat (BS) date pickers and an event calendar, a Nepali text input for any keyboard, address and map pickers, rupee and phone inputs, tables that sort क to ज्ञ, receipts and tax invoices, and functions such as Preeti to Unicode.

Try every field at [nepali-ui.vercel.app](https://nepali-ui.vercel.app). Switch between ENG and NP at the top to see the components, and their code, in either language.

> **More components are on the way.** There are 28 items today, and the library is still growing. See [What comes next](#what-comes-next).

The calendar is styled after the printed Nepali wall calendar. Saturdays are red, the AD date sits in small print beside each BS date, and the day you pick gets a pen ring.

Everything is distributed as a shadcn registry, works in English and Nepali, uses your theme colours, and gives you ordinary values such as `Date`.

![The Nepali UI home page, with a Nepali membership form beside a morning sky](public/og-image.png)

## Install

```bash
npx shadcn@latest add HimanchalK/Nepali-ui/nepali-date-picker
```

| Item | What you get |
| --- | --- |
| `nepali-date-picker` | `NepaliDatePicker`, `NepaliDateRangePicker` and the calendar |
| `nepali-date-input` | `NepaliDateInput`, a text field for typed dates, and everything above |
| `nepali-fiscal-year-picker` | `NepaliFiscalYearPicker` for a fiscal year, quarter or month, and functions for them |
| `nepali-address-picker` | `NepaliAddressPicker` for province, district, municipality and ward, and the lists behind it |
| `nepali-amount-input` | `NepaliAmountInput` for rupees, with lakh and crore commas, and functions for formatting and words |
| `nepali-phone-input` | `NepaliPhoneInput`, and functions to read and format phone numbers |
| `nepali-text-input` | `NepaliTextInput`, which turns romanized Nepali into Devanagari as you type |
| `nepali-name-input` | `NepaliNameInput`, a name in English and Nepali: type one and the other is written |
| `nepali-date-filter` | `NepaliDateFilter`, a bar with today, this month, this fiscal year or dates of your own |
| `nepali-wheel-picker` | `NepaliWheelPicker`, year, month and day on wheels, for a date of birth on a phone |
| `nepali-search` | `NepaliSearch`, a dropdown where typing "shrestha" finds श्रेष्ठ in your own list |
| `nepali-code-input` | `NepaliCodeInput`, a code from a text message in either kind of digits, with "send again" |
| `nepali-form-steps` | `NepaliStepForm` and `NepaliSteps`, a long form in steps, १, २, ३ |
| `nepali-display` | `NepaliDate`, `NepaliRelativeTime` ("३ दिन अघि") and `NepaliAmount` for tables and text |
| `nepali-avatar` | `NepaliAvatar`, a photo or initials. श्रेष्ठ is श्रे, not श |
| `nepali-map-picker` | `NepaliMapPicker`, a province or district chosen on a map of Nepal |
| `nepali-data-table` | `NepaliDataTable`, a table that sorts क to ज्ञ, finds names in either script and shows BS dates |
| `nepali-receipt` | `NepaliReceipt`, a paper bill or tax invoice with a BS date, VAT and the amount in words, and `printReceipt` |
| `nepali-event-calendar` | `NepaliEventCalendar`, a BS month with your own events and holidays on it |
| `nepali-timeline` | `NepaliTimeline`, the steps of an application or a history, with BS dates |
| `nepali-activity-graph` | `NepaliActivityGraph`, a square for each day by BS month, for attendance or habits |
| `nepali-countdown` | `NepaliCountdown`, "SEE सुरु हुन १२ दिन बाँकी" |
| `nepali-application-form` | A whole application form that uses the fields above |
| `nepali-calendar` | `NepaliCalendar` only |
| `nepali-date` | Conversion, formatting and parsing only, no React |
| `nepali-digits` | "२०८३" to "2083" and back, and `parseNepaliNumber` |
| `nepali-preeti` | `preetiToUnicode`: "g]kfn" to नेपाल |
| `nepali-slug` | `nepaliSlug`: "मेरो नाम" to "mero-naam" |

Adding several? Set up the short name `@nepali` once:

```bash
npx shadcn@latest registry add "@nepali=https://nepali-ui.vercel.app/r/{name}.json"
npx shadcn@latest add @nepali/nepali-date-picker
```

Works with the Radix and Base UI versions of shadcn/ui.

## Use

```tsx
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />
<NepaliDatePicker locale="ne" captionLayout="dropdown" />
<NepaliDatePicker disabled={(date) => date > new Date()} />
<NepaliDateRangePicker shortcuts /> // this month, last 30 days, this fiscal year
```

These go in a client component (`"use client"`). For limits based on today, pass a function as above: `disabled={{ after: new Date() }}` reads the clock while the page is prerendered, which stops `next build` in projects with `cacheComponents` on, the default for new Next.js apps.

In a form, `name` sends the AD date as `2024-04-27`, and `required` works as on a native input. Range and fiscal year pickers send `name-from` and `name-to`.

Other props are passed to the calendar, which takes the props of [React DayPicker](https://daypicker.dev). Set `showGregorian={false}` to hide the AD dates.

```tsx
import { NepaliFiscalYearPicker } from "@/components/ui/nepali-fiscal-year-picker"

const [period, setPeriod] = React.useState<FiscalPeriod>() // { from: Date, to: Date }

<NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />
<NepaliFiscalYearPicker smallest="year" locale="ne" />
```

```tsx
import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"
import { formatNepaliAddress, formatShortAddress } from "@/lib/nepali-address"

const [address, setAddress] = React.useState<NepaliAddress>({}) // ids

<NepaliAddressPicker value={address} onValueChange={setAddress} />
<NepaliAddressPicker search /> // "birtamod 5" fills in all four
<NepaliAddressPicker smallest="district" locale="ne" />

formatNepaliAddress(address) // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"
formatShortAddress(address)  // "Pokhara-6, Kaski"
```

```tsx
import { NepaliAmountInput } from "@/components/ui/nepali-amount-input"
import { amountInWords, formatAmount } from "@/lib/nepali-amount"

const [amount, setAmount] = React.useState<number>() // in rupees

<NepaliAmountInput value={amount} onValueChange={setAmount} words />
<NepaliAmountInput locale="ne" paisa={false} />

formatAmount(1234567)       // "12,34,567"
amountInWords(150000, "ne") // "एक लाख पचास हजार रुपैयाँ मात्र"
```

```tsx
import { NepaliPhoneInput } from "@/components/ui/nepali-phone-input"

const [phone, setPhone] = React.useState<string>() // "+9779841234567"

<NepaliPhoneInput value={phone} onValueChange={setPhone} />
<NepaliPhoneInput landline />
```

```tsx
import { NepaliTextInput } from "@/components/ui/nepali-text-input"
import { suggestWords, toNepaliText } from "@/lib/nepali-text"

const [text, setText] = React.useState("")

<NepaliTextInput value={text} onValueChange={setText} />
<NepaliTextInput rows={4} />
<NepaliTextInput defaultScript="layout" /> // Romanized Unicode keyboard layout

// A menu in the field explains the ways to type, and a hint shows until the
// first word was written. Turn the hint off, or put both in Nepali:
<NepaliTextInput hint={false} />
<NepaliTextInput locale="ne" />

toNepaliText("mero naam sita ho") // "मेरो नाम सीता हो"
suggestWords("thulo")             // ["ठूलो", "थुलो", "ठुलो"]
```

```tsx
import { NepaliNameInput } from "@/components/ui/nepali-name-input"
import { NepaliSearch } from "@/components/ui/nepali-search"

<NepaliNameInput name="father" /> // sends father-en and father-ne
<NepaliSearch options={["सीता श्रेष्ठ", "राम थापा"]} /> // "shrestha" finds the first
```

```tsx
import { NepaliAmount, NepaliDate } from "@/components/ui/nepali-display"
import { NepaliRelativeTime } from "@/components/ui/nepali-relative-time"

<NepaliDate value="2024-04-27" locale="ne" />    // २०८१ वैशाख १५
<NepaliRelativeTime value={paidAt} locale="ne" /> // ३ दिन अघि
<NepaliAmount value={1234567} compact />         // Rs. 12.35 lakh
```

Colours come from your theme: `--primary` for the ring and ranges, `--muted` for today. The install adds one more, `--saturday`.

```ts
import { convertADToBS, convertBSToAD, formatBSDate, parseBSDate } from "@/lib/nepali-date"

convertADToBS(new Date(2024, 3, 13))            // { year: 2081, month: 0, day: 1 }
convertBSToAD({ year: 2081, month: 0, day: 1 }) // Date for 13 April 2024
formatBSDate(date, "PPP")                       // "Baishakh 1st, 2081"
parseBSDate("2081-01-15")                       // Date for 27 April 2024
```

- Months count from 0, like `Date.getMonth()`.
- 1975 to 2100 BS is supported. Conversions return `null` outside it. Future years are projections until the official calendar is published.
- A picked date is local midnight. Send `format(date, "yyyy-MM-dd")` to a server, not `toISOString()`, which gives the previous day in Nepal.
- `NepaliDateInput` adds the dashes while you type: `20810115` becomes `2081-01-15`.
- `NepaliDateInput` marks text that is not a valid, enabled date as invalid when it loses focus, and its value becomes `undefined`.
- On a prerendered page without `cacheComponents`, an inline `NepaliCalendar` highlights the day of the build until it hydrates. Load it on the client only, or pass `today`. With `cacheComponents`, it appears once the page has loaded.

## What comes next

More components will be added. Finance tools for Nepal are planned next.

Each new item is added to the same registry, so you install it with the same command. What you have already copied into your project does not change until you add it again.

Missing something, or found a mistake? [Open an issue](https://github.com/HimanchalK/Nepali-ui/issues).

## Develop

The registry source is in `src/registry/nepali`, listed in `registry.json`. The rest of `src` is the documentation site.

```bash
pnpm dev
pnpm test       # and pnpm test:tz for six time zones
pnpm typecheck
pnpm lint
pnpm exec shadcn registry validate
```

To try an item in another project before pushing:

```bash
pnpm exec shadcn build -o /tmp/r
npx shadcn@latest add /tmp/r/nepali-date-picker.json
```

## Sources and license

What the dates, tax rules and other facts are based on is listed at [nepali-ui.vercel.app/docs/sources](https://nepali-ui.vercel.app/docs/sources).

The address data comes from [local-states-nepal](https://github.com/sagautam5/local-states-nepal) (MIT, Sagar Gautam), with spelling corrections. The map comes from [nepal-geojson](https://github.com/Acesmndr/nepal-geojson) (MIT, Aashish Manandhar), simplified. The Preeti keys were checked against [preeti2unicode](https://www.npmjs.com/package/preeti2unicode) and [nepali-keyboard-layouts](https://www.npmjs.com/package/nepali-keyboard-layouts) (both MIT).

MIT. Made by [Himanchal Khatiwada](https://himanchalk.com.np).
