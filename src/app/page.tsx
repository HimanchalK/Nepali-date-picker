import Link from "next/link"

import {
  DateOfBirthDemo,
  DatePickerDemo,
  InputDemo,
  NepaliDemo,
  RangeDemo,
} from "@/components/docs/demos"
import { CodeBlock } from "@/components/docs/code-block"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { Hero } from "@/components/site/hero"
import { Sheet } from "@/components/site/sheet"

const demos = [
  {
    title: "Pick a day",
    text: "The AD date sits in small print beside every BS date.",
    demo: <DatePickerDemo />,
  },
  {
    title: "Pick a range",
    text: "For leave requests, bookings and reports. Two months side by side.",
    demo: <RangeDemo />,
  },
  {
    title: "Type it",
    text: "Accepts 2081-01-15 or २०८१-०१-१५.",
    demo: <InputDemo />,
  },
  {
    title: "Jump to a year",
    text: "Month and year menus, so a birthday is not 400 clicks away.",
    demo: <DateOfBirthDemo />,
  },
  {
    title: "Show it in Nepali",
    text: "Month names, weekdays, digits and screen reader labels.",
    demo: <NepaliDemo />,
  },
]

const code = `import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

const [date, setDate] = React.useState<Date>()

<NepaliDatePicker value={date} onValueChange={setDate} />`

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="space-y-14 sm:space-y-20">
        <Hero />

        <Sheet className="px-5 py-9 sm:px-10 sm:py-12">
          <h2 className="font-poster text-3xl sm:text-4xl">Try each picker</h2>
          <ul className="mt-6 divide-y">
            {demos.map(({ title, text, demo }) => (
              <li
                key={title}
                className="grid items-center gap-4 py-7 md:grid-cols-2 md:gap-10"
              >
                <div>
                  <h3 className="text-xl font-bold">{title}</h3>
                  <p className="mt-1 max-w-prose text-muted-foreground">
                    {text}
                  </p>
                </div>
                {demo}
              </li>
            ))}
          </ul>
        </Sheet>

        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div className="space-y-4 text-lg leading-snug">
            <h2 className="font-poster text-3xl sm:text-4xl">
              The code is yours
            </h2>
            <p>
              The shadcn CLI copies the source into your project. Change
              anything, and there is no package to keep up to date.
            </p>
            <p>
              It uses your theme colours. This site is an example: the same
              files, with a blue and crimson theme.
            </p>
            <p>
              <Link
                href="/docs"
                className="font-bold underline underline-offset-4"
              >
                Read the docs
              </Link>
            </p>
          </div>
          <CodeBlock code={code} />
        </section>
      </main>
      <Footer />
    </>
  )
}
