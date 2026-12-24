import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import {
  FieldGrid,
  HeroCalendar,
  Playground,
  PlaygroundControls,
  type FieldName,
} from "@/components/home/playground"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { InstallCommand } from "@/components/site/install-command"
import { Wordmark } from "@/components/site/logo"

const SOURCES: Record<FieldName, string> = {
  input: "<NepaliDateInput value={date} onValueChange={setDate} />",
  range: "<NepaliDateRangePicker value={range} onValueChange={setRange} />",
  fiscal: "<NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />",
  amount:
    "<NepaliAmountInput value={amount} onValueChange={setAmount} words />",
  address: "<NepaliAddressPicker value={address} onValueChange={setAddress} />",
  phone: "<NepaliPhoneInput value={phone} onValueChange={setPhone} />",
}

const ITEMS: Record<FieldName, string> = {
  input: "nepali-date-input",
  range: "nepali-date-picker",
  fiscal: "nepali-fiscal-year-picker",
  amount: "nepali-amount-input",
  address: "nepali-address-picker",
  phone: "nepali-phone-input",
}

const sources = Object.fromEntries(
  Object.entries(SOURCES).map(([name, code]) => [
    name,
    <div key={name} className="space-y-3">
      <InstallCommand item={ITEMS[name as FieldName]} />
      <CodeBlock code={code} />
    </div>,
  ])
) as Record<FieldName, React.ReactNode>

const wrap = "mx-auto w-full max-w-5xl px-5 sm:px-8"

export default function HomePage() {
  return (
    <Playground>
      <div className={wrap}>
        <Header />
      </div>
      <main id="content" tabIndex={-1} className="outline-none">
        {/* The calendar's top edge sits on the bar, 13.9% of --word down. */}
        <div className="overflow-x-clip pt-6 [--word:clamp(13rem,58vw,17rem)] sm:pt-10 lg:[--word:22rem]">
          <div
            className={`${wrap} grid gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_26rem]`}
          >
            <div className="min-w-0">
              <Wordmark className="block w-(--word)" />
              <h1 className="mt-9 text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
                Form fields for Nepal
              </h1>
              <p className="mt-3 mb-7 max-w-[31rem] text-lg leading-normal text-muted-foreground">
                React components for Bikram Sambat dates, fiscal years,
                addresses, rupees and phone numbers. Install one and it uses
                your shadcn theme.
              </p>
              <InstallCommand item="nepali-date-picker" />
              <div className="mt-8">
                <PlaygroundControls />
              </div>
            </div>
            <div className="relative self-start rounded-xl border bg-card p-4 sm:p-5 lg:mt-[calc(var(--word)*0.139)] lg:rounded-t-none lg:border-t-0">
              <HeroCalendar />
            </div>
          </div>
        </div>

        <section aria-labelledby="fields" className={`${wrap} pt-20 sm:pt-24`}>
          <h2
            id="fields"
            className="mb-8 text-3xl leading-tight font-semibold tracking-tight"
          >
            Try the rest
          </h2>
          <FieldGrid sources={sources} />
          <Link
            href="/docs"
            className="mt-14 mb-20 inline-flex h-12 items-center gap-2.5 rounded-lg bg-foreground px-5 text-lg font-medium text-background outline-none hover:bg-foreground/88 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <span className="nudge leading-none">Read the docs</span>
            <ArrowRightIcon className="size-4.5" />
          </Link>
        </section>
      </main>
      <div className={wrap}>
        <Footer />
      </div>
    </Playground>
  )
}
