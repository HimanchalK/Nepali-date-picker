import { convertBSToAD, formatBSDate } from "@/registry/nepali/lib/nepali-date"
import { formatAmount } from "@/registry/nepali/lib/nepali-amount"
import { getInitials } from "@/registry/nepali/lib/nepali-initials"
import { searchNepali } from "@/registry/nepali/lib/nepali-search"
import { sortNepali } from "@/registry/nepali/lib/nepali-sort"

const NAMES = ["राम थापा", "सीता श्रेष्ठ", "दीपक लिम्बू"]
const WORDS = ["कमल", "क्षमा", "खेम"]
const AMOUNT = 12345678

const results = (names: string[]) =>
  names.length ? names.join(", ") : "0 results"

// Both columns are worked out here, so the table cannot claim what is not so.
const ROWS = [
  {
    task: "Pick 32 Asar 2083",
    about: "A browser’s date field only knows AD",
    without: "No such day",
    whyNot: "Its months end at 31",
    with: formatBSDate(
      convertBSToAD({ year: 2083, month: 2, day: 32 }),
      "yyyy LLLL d",
      "ne"
    ),
    why: "Your code gets a normal Date",
  },
  {
    task: "Search a list for “shrestha”",
    about: "The names are stored in Nepali",
    without: results(NAMES.filter((name) => name.includes("shrestha"))),
    whyNot: "No letters in common",
    with: results(
      searchNepali(
        NAMES.map((name) => ({ value: name, label: name })),
        "shrestha"
      ).map(({ label }) => label)
    ),
    why: "Matched by sound",
  },
  {
    task: "Show the initial of श्रेष्ठ",
    about: "In place of a missing photo",
    without: "श्रेष्ठ"[0],
    whyNot: "Part of the letter",
    with: getInitials("श्रेष्ठ"),
    why: "The letter as it is written",
  },
  {
    task: `Write ${AMOUNT} rupees`,
    about: "As on a bill in Nepal",
    without: AMOUNT.toLocaleString("en-US"),
    whyNot: "Grouped in thousands",
    with: formatAmount(AMOUNT, "ne"),
    why: "Grouped in lakh and crore",
  },
  {
    task: `Sort ${WORDS.join(", ")}`,
    about: "Schools teach क्ष after ह",
    without: [...WORDS].sort().join(", "),
    whyNot: "By character code",
    with: sortNepali(WORDS).join(", "),
    why: "In the order of the alphabet",
  },
]

const big = "block text-2xl leading-tight font-medium"

/** What an ordinary field or function does, and what the library does. */
export function Comparison() {
  return (
    <table className="block w-full border-separate border-spacing-0 text-lg md:table">
      <thead className="max-md:hidden">
        <tr className="text-left">
          <th scope="col" className="w-[38%] pb-2 font-semibold">
            <span className="sr-only">Task</span>
          </th>
          <th scope="col" className="w-1/4 px-5 pt-4 pb-2 font-semibold text-muted-foreground">
            Without It
          </th>
          <th scope="col" className="rounded-t-xl bg-tint px-5 pt-4 pb-2 font-semibold">
            With Nepali UI
          </th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {ROWS.map((row) => (
          <tr key={row.task} className="group max-md:mb-8 max-md:block">
            <th
              scope="row"
              className="border-t pt-4 pr-5 pb-3 text-left font-normal max-md:block"
            >
              <span className="block leading-snug font-semibold">{row.task}</span>
              <span className="block text-base leading-snug text-muted-foreground">
                {row.about}
              </span>
            </th>
            <Cell label="Without It" value={row.without} note={row.whyNot} className="text-muted-foreground max-md:px-0 md:border-t" />
            <Cell label="With Nepali UI" value={row.with} note={row.why} strong className="bg-tint max-md:rounded-xl md:border-t md:group-last:rounded-b-xl" />
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Cell({
  label,
  value,
  note,
  strong,
  className,
}: {
  label: string
  value: string
  note: string
  strong?: boolean
  className: string
}) {
  return (
    <td className={`px-5 pt-4 pb-3 max-md:block ${className}`}>
      <span className="block text-sm text-muted-foreground md:hidden">
        {label}
      </span>
      <span
        lang={/[ऀ-ॿ]/.test(value) ? "ne" : undefined}
        className={strong ? `${big} text-primary` : big}
      >
        {value}
      </span>
      <span className="block text-base leading-snug text-muted-foreground">
        {note}
      </span>
    </td>
  )
}
