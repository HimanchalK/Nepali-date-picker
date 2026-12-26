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
  /** What it is about, in a word or two of Nepali. */
  sample?: string
  /** More words people search with, in Nepali and in English letters. */
  keywords?: string
}

const component = ({
  slug,
  ...entry
}: { slug: SceneName } & Omit<DocsEntry, "href" | "source" | "scene">) => ({
  href: `/docs/components/${slug}`,
  source: `src/registry/nepali/ui/nepali-${slug}.tsx`,
  scene: slug,
  ...entry,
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
        keywords: "install setup npm shadcn suru सुरु",
      },
      {
        href: "/docs/components",
        title: "All components",
        description: "Every field and block, and what each of them does.",
        keywords: "list overview",
      },
      {
        href: "/docs/sources",
        title: "Sources",
        description:
          "Where the tax rules, dates and places come from, and what is still open.",
        keywords: "srot स्रोत reference law rules data official license credits",
      },
    ],
  },
  {
    title: "Dates",
    pages: [
      component({
        slug: "date-picker",
        title: "Date picker",
        description:
          "Pick one Bikram Sambat date, or a range of them, from a calendar.",
        sample: "२०८३ पौष ११",
        keywords: "miti मिति din दिन bida बिदा leave booking range",
      }),
      component({
        slug: "date-input",
        title: "Date input",
        description:
          "Type a Bikram Sambat date in English or Nepali digits, or pick it from a calendar.",
        sample: "२०५५-०४-१२",
        keywords: "miti मिति janma जन्म birthday dob",
      }),
      component({
        slug: "date-filter",
        title: "Date filter",
        description:
          "A bar above a list or report: today, this month, this fiscal year, or dates of your own.",
        sample: "यो महिना",
        keywords: "miti मिति mahina महिना report",
      }),
      component({
        slug: "wheel-picker",
        title: "Wheel picker",
        description:
          "Turn three wheels for the year, month and day. Made for a date of birth on a phone.",
        sample: "साउन १२",
        keywords: "miti मिति janma जन्म birthday dob mobile",
      }),
      component({
        slug: "calendar",
        title: "Calendar",
        description:
          "A Bikram Sambat calendar that stays open on the page, with AD dates in small print.",
        sample: "पौष",
        keywords: "miti मिति patro पात्रो",
      }),
      component({
        slug: "event-calendar",
        title: "Event calendar",
        description:
          "A month in BS with your own events and holidays on it, and a list of them below.",
        sample: "दसैं",
        keywords: "miti मिति patro पात्रो karyakram कार्यक्रम bida बिदा holiday festival",
      }),
      component({
        slug: "fiscal-year-picker",
        title: "Fiscal year picker",
        description:
          "Pick a Nepali fiscal year, Shrawan to Asar, or one quarter or month of it.",
        sample: "२०८३/८४",
        keywords: "aarthik आर्थिक barsa वर्ष kar कर tax quarter",
      }),
      component({
        slug: "countdown",
        title: "Countdown",
        description:
          "“SEE सुरु हुन १२ दिन बाँकी”, or boxes that count days, hours, minutes and seconds.",
        sample: "१२ दिन",
        keywords: "miti मिति din दिन baki बाँकी exam timer",
      }),
    ],
  },
  {
    title: "People",
    pages: [
      component({
        slug: "name-input",
        title: "Name input",
        description:
          "A name in English and Nepali side by side. Type the English, and the Nepali is written for you.",
        sample: "सीता",
        keywords: "naam नाम full name",
      }),
      component({
        slug: "text-input",
        title: "Text input",
        description:
          "Type romanized Nepali on any keyboard and get Devanagari, with spellings to choose from.",
        sample: "नमस्ते",
        keywords: "lekhnu लेख्नु typing keyboard romanized unicode textarea",
      }),
      component({
        slug: "phone-input",
        title: "Phone input",
        description:
          "Nepali mobile and landline numbers, typed any way people write them.",
        sample: "९८४१",
        keywords: "phone फोन mobile मोबाइल number नम्बर",
      }),
      component({
        slug: "avatar",
        title: "Avatar",
        description:
          "A photo or initials that respect Nepali letters: श्रेष्ठ becomes श्रे, not श.",
        sample: "श्रे",
        keywords: "naam नाम photo फोटो initials picture",
      }),
      component({
        slug: "code-input",
        title: "Code input",
        description:
          "The code of a text message, in English or Nepali digits, with “send again” that counts down.",
        sample: "४ ८ २ १",
        keywords: "otp sms code कोड verify login",
      }),
    ],
  },
  {
    title: "Places",
    pages: [
      component({
        slug: "address-picker",
        title: "Address picker",
        description:
          "Province, district, municipality and ward, step by step or found by name.",
        sample: "कास्की",
        keywords: "thegana ठेगाना jilla जिल्ला palika पालिका wada वडा pradesh प्रदेश",
      }),
      component({
        slug: "map-picker",
        title: "Map picker",
        description:
          "Choose a province or a district on a map of Nepal. Shares its values with the address picker.",
        sample: "७ प्रदेश",
        keywords: "naksa नक्सा thegana ठेगाना jilla जिल्ला pradesh प्रदेश",
      }),
    ],
  },
  {
    title: "Money",
    pages: [
      component({
        slug: "amount-input",
        title: "Amount input",
        description:
          "Rupees with lakh and crore commas as you type, and the amount in words.",
        sample: "१,५०,०००",
        keywords: "paisa पैसा rupiya रुपैयाँ rakam रकम talab तलब salary price currency",
      }),
      component({
        slug: "receipt",
        title: "Receipt",
        description:
          "A paper bill or tax invoice with a BS date, VAT and the amount in words. It prints without the page around it.",
        sample: "रसिद",
        keywords: "paisa पैसा bill बिल rasid रसिद invoice tax kar कर bijak बीजक vat pan print",
      }),
    ],
  },
  {
    title: "Lists and progress",
    pages: [
      component({
        slug: "search",
        title: "Search",
        description:
          "A dropdown that finds श्रेष्ठ when you type “shrestha”, in any list you give it.",
        sample: "shrestha",
        keywords: "khoj खोज find select dropdown combobox",
      }),
      component({
        slug: "data-table",
        title: "Data table",
        description:
          "Sorts क to ज्ञ, finds names typed in English letters, and shows BS dates and lakh and crore.",
        sample: "क–ज्ञ",
        keywords: "talika तालिका list sort",
      }),
      component({
        slug: "display",
        title: "Display",
        description:
          "Show BS dates, “३ दिन अघि” and lakh and crore amounts in tables, cards and text.",
        sample: "३ दिन अघि",
        keywords: "miti मिति paisa पैसा time ago relative",
      }),
      component({
        slug: "timeline",
        title: "Timeline",
        description:
          "What happened when, in BS: the steps of an application, or a history by month or year.",
        sample: "२०७९",
        keywords: "itihas इतिहास history status",
      }),
      component({
        slug: "activity-graph",
        title: "Activity graph",
        description:
          "A square for each day, by Nepali month. For attendance, habits, sales or study.",
        sample: "हाजिरी",
        keywords: "hajiri हाजिरी attendance heatmap chart",
      }),
    ],
  },
  {
    title: "Forms",
    pages: [
      {
        href: "/docs/forms",
        title: "Forms guide",
        description:
          "Use the fields in a plain form or with React Hook Form, and send dates to a server safely.",
        keywords: "faram फारम submit validation server",
      },
      component({
        slug: "form-steps",
        title: "Form steps",
        description:
          "A long form in steps, १, २, ३. Each step is checked before the next, and nothing is lost.",
        sample: "१ २ ३",
        keywords: "faram फारम wizard multi step",
      }),
      {
        href: "/docs/blocks/application-form",
        title: "Application form",
        description:
          "A job application with names in both scripts, date of birth, phone, address and salary.",
        source: "src/registry/nepali/blocks/nepali-application-form.tsx",
        scene: "application-form",
        sample: "आवेदन",
        keywords: "faram फारम aabedan आवेदन jagir जागिर job block",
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
        sample: "वि.सं.",
        keywords: "miti मिति convert ad bs",
      },
      {
        href: "/docs/text-functions",
        title: "Text functions",
        description:
          "Preeti to Unicode, Nepali slugs and Nepali digits. Small, and without React or other packages.",
        source: "src/registry/nepali/lib/nepali-preeti.ts",
        scene: "text-functions",
        sample: "प्रीति",
        keywords: "preeti प्रीति font unicode slug digits numbers",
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
