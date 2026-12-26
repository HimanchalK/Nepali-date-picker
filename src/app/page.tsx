import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Comparison } from "@/components/home/comparison"
import { Finder } from "@/components/home/finder"
import { SelfFillingForm } from "@/components/home/self-filling-form"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { InstallCommand } from "@/components/site/install-command"
import { ThemeCode, ThemeSwatches } from "@/components/site/theme-picker"

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8"

const button =
  "press group inline-flex h-12 items-center rounded-lg px-4 font-medium sm:px-5 sm:text-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

const CHECKS = [
  [
    "126 years",
    "BS 1975 to 2100, compared with four published datasets. Five years were corrected.",
  ],
  [
    "753 places",
    "Every local level, with its wards. The total of 6,743 wards is the official one.",
  ],
  [
    "Six time zones",
    "The date tests run from Pago Pago to Kiritimati, so a birthday stays on its day.",
  ],
  [
    "Still open",
    "BS 2084 onwards is not official until it is published. Spellings of places have not been checked against a government list.",
  ],
]

function SectionHeading({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: string
}) {
  return (
    <div>
      <h2
        id={id}
        className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
      >
        {title}
      </h2>
      <p className="mt-2 max-w-prose text-lg leading-normal text-muted-foreground">
        {children}
      </p>
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="content" tabIndex={-1} className="outline-none">
        <div className="sky">
          <div
            className={`${wrap} grid items-center gap-x-16 gap-y-12 pt-10 pb-16 sm:pt-12 sm:pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]`}
          >
            <div className="settle">
              <h1 className="text-[2.6rem] leading-[1.06] font-semibold tracking-tight sm:text-6xl">
                React Components for Nepal
              </h1>
              <p className="mt-4 max-w-[33rem] text-lg leading-normal text-muted-foreground sm:text-xl sm:leading-normal">
                Bikram Sambat dates, Nepali typing, addresses down to the ward,
                lakh and crore. Copy them into your project, and the code is
                yours.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/docs/components"
                  className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}
                >
                  <span className="leading-none">Browse Components</span>
                  <ArrowRightIcon
                    aria-hidden
                    className="ml-2 size-4.5 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
                <Link
                  href="/docs"
                  className={`${button} border-[1.5px] border-foreground hover:bg-card/70`}
                >
                  <span className="leading-none">Read the Docs</span>
                </Link>
              </div>
              <div className="mt-7 max-w-[33rem]">
                <InstallCommand item="nepali-date-picker" />
              </div>
            </div>
            <SelfFillingForm />
          </div>
        </div>

        <section aria-labelledby="compare" className={`reveal ${wrap} pt-14 sm:pt-20`}>
          <SectionHeading id="compare" title="What a Normal Input Gets Wrong">
            Small things, but people in Nepal meet them on every form.
          </SectionHeading>
          <div className="mt-8">
            <Comparison />
          </div>
        </section>

        <section aria-labelledby="find" className={`reveal ${wrap} pt-20 sm:pt-28`}>
          <SectionHeading id="find" title="Find What You Need">
            Search in English, in Nepali, or in Nepali with English letters.
          </SectionHeading>
          <div className="mt-6">
            <Finder />
          </div>
        </section>

        <section
          aria-labelledby="checked"
          className={`reveal ${wrap} grid gap-x-16 gap-y-8 pt-16 sm:pt-24 lg:grid-cols-[1fr_1.5fr]`}
        >
          <SectionHeading id="checked" title="Checked Against Published Sources">
            BS month lengths follow no formula, so a wrong table means a wrong
            birthday. Here is what was checked, and what is still open.
          </SectionHeading>
          <dl>
            {CHECKS.map(([title, text]) => (
              <div
                key={title}
                className="grid gap-x-6 gap-y-1 border-t pt-5 pb-4 sm:grid-cols-[11rem_1fr]"
              >
                <dt className="text-2xl leading-tight font-semibold">{title}</dt>
                <dd className="max-w-prose leading-normal">{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="theme"
          className={`reveal ${wrap} grid gap-x-16 gap-y-8 pt-20 pb-24 sm:pt-28 lg:grid-cols-[1fr_1.5fr]`}
        >
          <SectionHeading id="theme" title="It Takes Your Theme">
            The components read the shadcn colours your project already has. Try
            one here, and every component on the site follows.
          </SectionHeading>
          <div className="min-w-0 space-y-4">
            <ThemeSwatches
              name="page-theme"
              className="[&_label]:h-12 [&_label]:border-border [&_label]:px-4 [&_label]:text-base [&>div]:gap-2"
            />
            <ThemeCode />
          </div>
        </section>
      </main>
      <div className={wrap}>
        <Footer />
      </div>
    </>
  )
}
