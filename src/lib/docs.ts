import type { Metadata } from "next"

import type { SceneName } from "@/components/scenes/scenes"

export interface DocsEntry {
  href: string
  title: string
  description: string
  /** The file on GitHub the page is about. */
  source?: string
  /** The film that shows it. */
  scene?: SceneName
}

const component = (slug: SceneName, title: string, description: string) => ({
  href: `/docs/components/${slug}`,
  title,
  description,
  source: `src/registry/nepali/ui/nepali-${slug}.tsx`,
  scene: slug,
})

/** The sidebar, in reading order. Also used for page titles and the sitemap. */
export const DOCS: { title: string; pages: DocsEntry[] }[] = [
  {
    title: "Start here",
    pages: [
      {
        href: "/docs",
        title: "Get started",
        description:
          "Add Nepali date, address, rupee and phone fields to any React project that uses shadcn/ui.",
      },
      {
        href: "/docs/forms",
        title: "Forms",
        description:
          "Use the fields in a plain form or with React Hook Form, and send dates to a server safely.",
      },
    ],
  },
  {
    title: "Components",
    pages: [
      {
        href: "/docs/components",
        title: "All components",
        description: "Every field and block, and what each of them does.",
      },
      component(
        "date-picker",
        "Date picker",
        "Pick one Bikram Sambat date, or a range of them, from a calendar."
      ),
      component(
        "date-input",
        "Date input",
        "Type a Bikram Sambat date in English or Nepali digits, or pick it from a calendar."
      ),
      component(
        "date-filter",
        "Date filter",
        "A bar above a list or report: today, this month, this fiscal year, or dates of your own."
      ),
      component(
        "wheel-picker",
        "Wheel picker",
        "Turn three wheels for the year, month and day. Made for a date of birth on a phone."
      ),
      component(
        "calendar",
        "Calendar",
        "A Bikram Sambat calendar that stays open on the page, with AD dates in small print."
      ),
      component(
        "fiscal-year-picker",
        "Fiscal year picker",
        "Pick a Nepali fiscal year, Shrawan to Asar, or one quarter or month of it."
      ),
      component(
        "address-picker",
        "Address picker",
        "Province, district, municipality and ward, step by step or found by name."
      ),
      component(
        "map-picker",
        "Map picker",
        "Choose a province or a district on a map of Nepal. Shares its values with the address picker."
      ),
      component(
        "amount-input",
        "Amount input",
        "Rupees with lakh and crore commas as you type, and the amount in words."
      ),
      component(
        "phone-input",
        "Phone input",
        "Nepali mobile and landline numbers, typed any way people write them."
      ),
      component(
        "text-input",
        "Text input",
        "Type romanized Nepali on any keyboard and get Devanagari, with spellings to choose from."
      ),
      component(
        "name-input",
        "Name input",
        "A name in English and Nepali side by side. Type the English, and the Nepali is written for you."
      ),
      component(
        "search",
        "Search",
        "A dropdown that finds श्रेष्ठ when you type “shrestha”, in any list you give it."
      ),
      component(
        "code-input",
        "Code input",
        "The code of a text message, in English or Nepali digits, with “send again” that counts down."
      ),
      component(
        "form-steps",
        "Form steps",
        "A long form in steps, १, २, ३. Each step is checked before the next, and nothing is lost."
      ),
    ],
  },
  {
    title: "Display",
    pages: [
      component(
        "display",
        "Display",
        "Show BS dates, “३ दिन अघि” and lakh and crore amounts in tables, cards and text."
      ),
      component(
        "avatar",
        "Avatar",
        "A photo or initials that respect Nepali letters: श्रेष्ठ becomes श्रे, not श."
      ),
      component(
        "data-table",
        "Data table",
        "Sorts क to ज्ञ, finds names typed in English letters, and shows BS dates and lakh and crore."
      ),
      component(
        "receipt",
        "Receipt",
        "A paper bill with a BS date, lakh commas, VAT and the amount in words. It can print itself."
      ),
      component(
        "event-calendar",
        "Event calendar",
        "A month in BS with your own events and holidays on it, and a list of them below."
      ),
      component(
        "timeline",
        "Timeline",
        "What happened when, in BS: the steps of an application, or a history by month or year."
      ),
      component(
        "activity-graph",
        "Activity graph",
        "A square for each day, by Nepali month. For attendance, habits, sales or study."
      ),
      component(
        "countdown",
        "Countdown",
        "“SEE सुरु हुन १२ दिन बाँकी”, or boxes that count days, hours, minutes and seconds."
      ),
    ],
  },
  {
    title: "Blocks",
    pages: [
      {
        href: "/docs/blocks/application-form",
        title: "Application form",
        description:
          "A job application with names in both scripts, date of birth, phone, address and salary.",
        source: "src/registry/nepali/blocks/nepali-application-form.tsx",
        scene: "application-form",
      },
    ],
  },
  {
    title: "Functions",
    pages: [
      {
        href: "/docs/date-functions",
        title: "Date functions",
        description:
          "Convert, format and parse Bikram Sambat dates. Works without React.",
        source: "src/registry/nepali/lib/nepali-date.ts",
        scene: "date-functions",
      },
      {
        href: "/docs/text-functions",
        title: "Text functions",
        description:
          "Preeti to Unicode, Nepali slugs and Nepali digits. Small, and without React or other packages.",
        source: "src/registry/nepali/lib/nepali-preeti.ts",
        scene: "text-functions",
      },
    ],
  },
]

const SMALL_WORDS = /^(a|an|and|as|at|but|by|for|from|in|of|on|or|the|to|with)$/

/** "Date of birth" to "Date of Birth". */
export const titleCase = (title: string) =>
  title
    .split(" ")
    .map((word, i) =>
      i > 0 && SMALL_WORDS.test(word)
        ? word
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ")

for (const group of DOCS) {
  group.title = titleCase(group.title)
  for (const page of group.pages) page.title = titleCase(page.title)
}

export const DOCS_PAGES = DOCS.flatMap((group) => group.pages)

export function docsMetadata(href: string): Metadata {
  const { title, description } = DOCS_PAGES.find((page) => page.href === href)!
  return { title, description }
}

/** "Date of birth" to "date-of-birth". */
export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
