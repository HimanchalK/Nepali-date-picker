import type { Metadata } from "next"

export interface DocsEntry {
  href: string
  title: string
  description: string
  /** The file on GitHub the page is about. */
  source?: string
}

const component = (slug: string, title: string, description: string) => ({
  href: `/docs/components/${slug}`,
  title,
  description,
  source: `src/registry/nepali/ui/nepali-${slug}.tsx`,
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
      },
    ],
  },
]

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
