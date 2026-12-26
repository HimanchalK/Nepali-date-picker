import { DatePickerDemo } from "@/components/docs/demos/date-picker"
import { DocsPage, Example, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { SceneCard } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { ThemeCode, ThemeSwatches } from "@/components/site/theme-picker"
import { NAMESPACE_COMMAND } from "@/lib/site"
import { DOCS_PAGES, docsMetadata } from "@/lib/docs"
import Link from "next/link"

export const metadata = docsMetadata("/docs")

const PICKS = ["date-picker", "text-input", "address-picker", "application-form"]

export default function Page() {
  return (
    <DocsPage
      href="/docs"
      sections={[
        {
          title: "Install",
          content: (
            <>
<Text>No shadcn/ui yet? Run <code>npx shadcn@latest init</code> first. Then add a field:</Text>
<InstallCommand item="nepali-date-picker" />
<Text>This copies the source into your project, so you can change any of it. It also adds the shadcn components it uses, and one colour, <code>--saturday</code>. If the CLI offers to overwrite a component you have changed, answer no.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
<Example code={`"use client"

import * as React from "react"
import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  const [date, setDate] = React.useState<Date>()
  return <NepaliDatePicker value={date} onValueChange={setDate} />
}`}>
<DatePickerDemo />
</Example>
<Text>The value is an ordinary <code>Date</code> at midnight, local time. Forms, validation and your API don&apos;t need to know about Bikram Sambat (BS). Dates from 1975 to 2100 BS (April 1918 to April 2044) are supported.</Text>
            </>
          ),
        },
        {
          title: "What you can install",
          content: (
            <>
<Text>Each field is its own item, named <code>nepali-</code> and what it is, such as <code>nepali-phone-input</code>. Its page has the command.</Text>
<div className="grid gap-5 pt-2 sm:grid-cols-2">
  {DOCS_PAGES.filter(({ scene }) => scene && PICKS.includes(scene)).map((page) => (
    <SceneCard key={page.href} href={page.href} title={page.title} description={page.description} scene={page.scene!}>
      <StillScene name={page.scene!} />
    </SceneCard>
  ))}
</div>
<p><Link href="/docs/components" className="rounded-sm font-medium underline underline-offset-4 decoration-foreground/40 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring">See all components</Link></p>
            </>
          ),
        },
        {
          title: "Language",
          content: (
            <>
<Text>Every field has a <code>locale</code> prop. <code>{'"en"'}</code> is the default. <code>{'"ne"'}</code> gives Nepali words and digits. The value your code gets is the same in both.</Text>
<Text>To see the examples and their code in Nepali, choose NP at the top of the page.</Text>
<CodeBlock code={`<NepaliDatePicker locale="ne" />`} />
            </>
          ),
        },
        {
          title: "Theme",
          content: (
            <>
<Text>The fields use your shadcn colours: <code>--primary</code> for the pen ring and ranges, <code>--muted</code> for today, and <code>--saturday</code> for the weekly holiday.</Text>
<Text>Try one here. It changes this whole site, and the code below is ready for your <code>globals.css</code>.</Text>
<ThemeSwatches name="docs-theme" />
<ThemeCode />
            </>
          ),
        },
        {
          title: "Short name",
          content: (
            <>
<Text>Adding several? Set up the short name <code>@nepali</code> once:</Text>
<CodeBlock lang="bash" code={`${NAMESPACE_COMMAND}
npx shadcn@latest add @nepali/nepali-date-picker`} />
            </>
          ),
        },
      ]}
    />
  )
}
