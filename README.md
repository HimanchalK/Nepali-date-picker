# Nepali Date Picker

The [shadcn/ui](https://ui.shadcn.com) calendar and date picker in Bikram Sambat (BS), distributed as a shadcn registry.

It renders the `Calendar` and `Popover` already in your project and only replaces the calendar maths, through React DayPicker's `dateLib` option. It looks and behaves exactly like your shadcn date picker, and values are ordinary `Date` objects.

## Install

```bash
npx shadcn@latest add HimanchalK/Nepali-date-picker/nepali-date-picker
```

| Item | What you get |
| --- | --- |
| `nepali-date-picker` | `NepaliDatePicker`, `NepaliDateRangePicker` and the calendar |
| `nepali-date-input` | `NepaliDateInput`, a text field for typed dates, and everything above |
| `nepali-calendar` | `NepaliCalendar` only |
| `nepali-date` | Conversion, formatting and parsing only, no React |

Works with the Radix and Base UI versions of shadcn/ui.

## Use

```tsx
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />
<NepaliDatePicker locale="ne" captionLayout="dropdown" />
<NepaliDatePicker disabled={{ after: new Date() }} />
```

Other props are passed to the calendar, which takes the same props as the shadcn/ui `Calendar`.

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
- On a prerendered page, an inline `NepaliCalendar` highlights the day of the build until it hydrates. Load it on the client only, or pass `today`.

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

## License

MIT
