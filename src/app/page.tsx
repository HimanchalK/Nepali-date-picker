import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { FormDemo } from "@/components/home/form-demo"
import {
  FieldGrid,
  LanguageSwitch,
  Playground,
} from "@/components/home/playground"
import { Film } from "@/components/scenes/film"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { InstallCommand } from "@/components/site/install-command"
import { Wordmark } from "@/components/site/logo"
import { ThemeCode, ThemeSwatches } from "@/components/site/theme-picker"

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8"

const button =
  "inline-flex h-12 items-center gap-2.5 rounded-lg px-5 text-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/** A heading that hangs from the bar, and something to use beside it. */
function SectionHeading({
  id,
  title,
  text,
  children,
}: {
  id: string
  title: string
  text: string
  children?: React.ReactNode
}) {
  return (
    <div className="hang mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="min-w-0">
        <h2
          id={id}
          className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl"
        >
          {title}
        </h2>
        <p className="mt-2 max-w-prose text-lg leading-snug text-muted-foreground">
          {text}
        </p>
      </div>
      {children}
    </div>
  )
}

export default function HomePage() {
  return (
    <Playground>
      <Header className={wrap} />
      <main id="content" tabIndex={-1} className="outline-none">
        <div className="overflow-x-clip pt-6 [--word:clamp(13rem,58vw,17rem)] sm:pt-8 lg:[--word:20rem]">
          <div className={wrap}>
            <Wordmark className="block w-(--word)" />
            <div className="mt-8 grid items-end gap-x-14 gap-y-7 lg:grid-cols-2">
              <div>
                <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
                  Form Fields for Nepal
                </h1>
                <p className="mt-3 max-w-[33rem] text-lg leading-normal text-muted-foreground">
                  React components for Nepali typing, Bikram Sambat dates,
                  addresses, rupees and phone numbers. Install one and it uses
                  your shadcn theme.
                </p>
              </div>
              <div className="min-w-0">
                <InstallCommand item="nepali-date-picker" />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/docs/components"
                className={`${button} bg-primary text-primary-foreground hover:bg-primary/88`}
              >
                <span className="nudge leading-none">Browse Components</span>
                <ArrowRightIcon aria-hidden className="size-4.5" />
              </Link>
              <Link
                href="/docs"
                className={`${button} border bg-card hover:border-input hover:bg-accent`}
              >
                <span className="nudge leading-none">Read the Docs</span>
              </Link>
            </div>
            <div className="mt-10">
              <Film />
            </div>
          </div>
        </div>

        <section aria-labelledby="fields" className={`${wrap} pt-24 sm:pt-32`}>
          <SectionHeading
            id="fields"
            title="Try Every Field"
            text="These are the real components. Type, pick and see what your code receives."
          >
            <LanguageSwitch />
          </SectionHeading>
          <FieldGrid />
        </section>

        <section aria-labelledby="form" className={`${wrap} pt-24 sm:pt-32`}>
          <SectionHeading
            id="form"
            title="One Form, Start to Finish"
            text="Type your name in English and it is written in Nepali too. Search for “birtamod 5” and the address fills itself in."
          />
          <FormDemo />
          <div className="mt-6 max-w-2xl">
            <InstallCommand item="nepali-application-form" />
          </div>
        </section>

        <section
          aria-labelledby="theme"
          className={`${wrap} pt-24 pb-24 sm:pt-32`}
        >
          <SectionHeading
            id="theme"
            title="Wears Your Colours"
            text="The fields read your shadcn theme. Choose one here, the whole site follows, and copy it if you like it."
          />
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <ThemeSwatches
              name="page-theme"
              className="[&_label]:h-14 [&_label]:w-[calc(50%-0.125rem)] [&_label]:text-base"
            />
            <ThemeCode />
          </div>
        </section>
      </main>
      <div className={wrap}>
        <Footer />
      </div>
    </Playground>
  )
}
