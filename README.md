# Nepali Date Picker

A Bikram Sambat (BS) date picker and calendar toolkit for React and Next.js.

![Nepali Date Picker](https://via.placeholder.com/800x400.png?text=Nepali+Date+Picker)

## Features

- 📅 **Single & range selection**, with an optional 12-hour time picker
- 🔁 **BS ⇄ AD conversion** for BS 1975–2100 (AD 1918-04-13 – 2044-04-12), correct in every time zone
- 🌐 **English / Nepali** month names, weekdays and Devanagari digits (typing accepts either script)
- ⌨️ **Keyboard & screen-reader friendly** — arrow keys, Home/End, PageUp/PageDown, Escape; labelled grid cells
- ✅ **Validation** — min/max dates apply to clicks, typing and keyboard navigation
- ⚛️ **Next.js App Router ready** — components ship with `"use client"`; utilities are server-safe
- 📦 **TypeScript** types included

## Installation

```bash
npm install nepali-date-picker   # or: pnpm add / yarn add
```

Requirements:

- Peer dependencies: `react` and `react-dom` 18 or 19
- `lucide-react` (calendar icon) is a regular dependency and installs automatically
- **Tailwind CSS** with shadcn/ui-style theme tokens (`primary`, `background`, `foreground`, `border`, `muted`, …). The components are styled with Tailwind classes and ship no CSS of their own.

## Entry points

| Import from | Contains | Use in |
|---|---|---|
| `nepali-date-picker` | Calendar utilities (conversion, validation, formatting) | Anywhere, including server components |
| `nepali-date-picker/components` | `BSDatePicker`, `BSDateRangePicker`, `BSTimePicker` (plus the utilities, re-exported) | Client components |

## Quick start

```tsx
import { BSDatePicker } from 'nepali-date-picker/components';

function App() {
  return <BSDatePicker onChange={(date) => console.log(date)} />;
}
```

## Usage

### Uncontrolled

```tsx
<BSDatePicker
  defaultValue={{ year: 2081, month: 0, day: 1 }}
  onChange={(date) => console.log(date)}
/>
```

Without `defaultValue` the picker starts on today (or empty if today is outside `minDate`/`maxDate`). Pass `defaultValue={null}` to start empty.

### Controlled

```tsx
const [date, setDate] = useState<BSDate | null>(null); // null = nothing selected

<BSDatePicker value={date} onChange={setDate} />
```

### Popover

```tsx
<BSDatePicker mode="popover" />
```

Opens on click or <kbd>↓</kbd>, closes on selection, <kbd>Esc</kbd>, <kbd>Enter</kbd> in the input, or an outside click.

### With time

```tsx
<BSDatePicker withTime />
```

Emitted dates include `hour`, `minute` and `second` only when `withTime` is set.

### Date range

```tsx
import { BSDateRangePicker } from 'nepali-date-picker/components';

<BSDateRangePicker
  onChange={({ start, end }) => console.log(start, end)}
/>
```

The first click sets `start`, the second sets `end` (the two are ordered automatically), and a third click starts a new range.

### Validation

```tsx
<BSDatePicker
  minDate={{ year: 2081, month: 0, day: 1 }}
  maxDate={{ year: 2082, month: 11, day: 30 }}
/>
```

### "Today" in Nepal time

By default "today" follows the device's time zone. To always use Nepal's date:

```tsx
<BSDatePicker timeZone="Asia/Kathmandu" />
```

## Props

### BSDatePicker

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `BSDate \| null` | - | Controlled value (`null` = no date) |
| `defaultValue` | `BSDate \| null` | today | Initial value when uncontrolled |
| `onChange` | `(date: BSDate) => void` | - | Called when a date (or time) is chosen |
| `locale` | `"en" \| "np"` | `"en"` | Display language and digits |
| `mode` | `"inline" \| "popover"` | `"inline"` | Always visible, or a dropdown |
| `minDate` | `BSDate` | - | Earliest selectable date (inclusive) |
| `maxDate` | `BSDate` | - | Latest selectable date (inclusive) |
| `withTime` | `boolean` | `false` | Show the time picker |
| `timeZone` | `string` | device zone | IANA zone that decides "today" |
| `className` | `string` | - | Extra classes for the wrapper |

### BSDateRangePicker

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `value` | `DateRange` | - | Controlled range |
| `defaultValue` | `DateRange` | empty | Initial range when uncontrolled |
| `onChange` | `(range: DateRange) => void` | - | Called on every click that changes the range |
| `locale` | `"en" \| "np"` | `"en"` | Display language and digits |
| `minDate` / `maxDate` | `BSDate` | - | Selectable bounds (inclusive) |
| `timeZone` | `string` | device zone | IANA zone that decides "today" |
| `className` | `string` | - | Extra classes for the wrapper |

### Types

```ts
interface BSDate {
  year: number;    // e.g. 2081
  month: number;   // 0-11 (0 = Baishakh)
  day: number;     // 1-32
  hour?: number;   // 0-23, only with withTime
  minute?: number; // 0-59
  second?: number; // 0-59
}

interface DateRange {
  start: BSDate | null;
  end: BSDate | null;
}
```

## Utility functions

```ts
import {
  convertADToBS,       // (ad: Date) => BSDate | null       uses the Date's local calendar day
  convertBSToAD,       // (bs: BSDate) => Date | null        local midnight
  addBSDays,           // (bs: BSDate, days: number) => BSDate | null
  getTodayBSDate,      // (opts?: { timeZone?: string }) => BSDate | null
  getDaysInBSMonth,    // (year, month) => number | null
  getFirstDayOfWeek,   // (year, month) => 0-6 | null        0 = Sunday
  getBSDayOfWeek,      // (bs: BSDate) => 0-6 | null
  getSupportedBSRange, // () => { min: BSDate; max: BSDate }
  getSupportedADRange, // () => { min: Date; max: Date }
  isValidBSDate,       // (bs) => boolean
  isDateWithinBounds,  // (bs, min?, max?) => boolean
  compareBSDates,      // (a, b) => negative | 0 | positive
  formatBSDate,        // (bs | null, { locale? }) => "YYYY/MM/DD" ("" for null)
  parseBSDateString,   // ("YYYY/MM/DD" | "YYYY-MM-DD", ASCII or Devanagari) => BSDate | null
  toDevanagariDigits,
  fromDevanagariDigits,
} from 'nepali-date-picker';
```

Functions return `null` instead of throwing for invalid dates and for dates outside the supported range.

```ts
convertADToBS(new Date(2024, 3, 13));              // { year: 2081, month: 0, day: 1 }
convertBSToAD({ year: 2081, month: 0, day: 1 });   // Date: 13 Apr 2024, local midnight
convertADToBS(new Date(2050, 0, 1));               // null (outside BS 1975–2100)
```

> Note: `new Date('2024-04-13')` is parsed as **UTC** midnight, which is still 12 April in the Americas. Use `new Date(2024, 3, 13)` for a local calendar date.

## Calendar data

Month lengths come from `src/lib/bs-calendar/data/bs-month-days.json` (BS 1975–2100). Far-future years in every published BS table are projections and can be revised. The row for **BS 2096 is known to be suspect** (its months total 364 days) and is pending verification.

## Development

This repo uses **pnpm** (`packageManager` in package.json; run `corepack enable` if needed).

```bash
pnpm install
pnpm test           # Jest
pnpm run test:tz    # calendar tests under 6 time zones
pnpm run build:lib  # library build (tsup)
pnpm dev            # docs site
```

## License

MIT © Himanchal Khatiwada
