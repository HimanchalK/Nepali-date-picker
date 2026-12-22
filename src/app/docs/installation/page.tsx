import type { Metadata } from "next"

import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage, PropsTable, Section, Text } from "@/components/docs/page"
import { addCommand } from "@/lib/site"

export const metadata: Metadata = { title: "Installation" }

const usage = `import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function Example() {
  return <NepaliDatePicker onValueChange={(date) => console.log(date)} />
}`

export default function InstallationPage() {
  return (
    <DocsPage
      title="Installation"
      description="Add the components to your project with the shadcn CLI."
      next={{ href: "/docs/usage", label: "Usage" }}
    >
      <Section title="1. Set up shadcn/ui">
        <Text>Skip this if your project has a components.json file.</Text>
        <CodeBlock code="npx shadcn@latest init" />
      </Section>

      <Section title="2. Add the date picker">
        <CodeBlock code={addCommand("nepali-date-picker")} />
        <Text>
          The source is copied into your project, and the shadcn components it
          uses are added if they are missing. If the CLI asks to overwrite a
          component you have customised, answer no.
        </Text>
      </Section>

      <Section title="3. Use it">
        <CodeBlock code={usage} />
      </Section>

      <Section title="Available items">
        <PropsTable
          rows={[
            ["nepali-date-picker", "ui", "Single and range pickers. Includes the calendar."],
            ["nepali-date-input", "ui", "Text field for typed dates, with a calendar. Includes the pickers."],
            ["nepali-calendar", "ui", "Only the calendar."],
            ["nepali-date", "lib", "Only conversion, formatting and parsing. No React."],
          ]}
        />
      </Section>
    </DocsPage>
  )
}
