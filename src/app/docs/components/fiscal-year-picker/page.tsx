import { FiscalYearDemo, FiscalYearOnlyDemo } from "@/components/docs/demos/fiscal-year-picker"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/fiscal-year-picker")

const fiscal = `import {
  formatFiscalPeriod,
  formatFiscalYear,
  getFiscalDate,
  getFiscalPeriod,
} from "@/lib/nepali-fiscal-year"

getFiscalDate(new Date(2026, 11, 24)) // { year: 2083, quarter: 2, month: 6 }

getFiscalPeriod("year", 2083)       // { from: 17 July 2026, to: 16 July 2027 }
getFiscalPeriod("quarter", 2083, 1) // Shrawan to Aswin 2083
getFiscalPeriod("month", 2083, 12)  // Asar 2084

formatFiscalYear(2083)     // "2083/84"
formatFiscalPeriod(period) // "FY 2083/84", "Q1 2083/84" or "Shrawan 2083"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/fiscal-year-picker"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliFiscalYearPicker } from "@/components/ui/nepali-fiscal-year-picker"

const [period, setPeriod] = React.useState<FiscalPeriod>()

<NepaliFiscalYearPicker value={period} onValueChange={setPeriod} />`}>
<FiscalYearDemo />
</Example>
<Text>The value is <code>{"{ from, to }"}</code>, the first and last day, so it also works with the range picker.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-fiscal-year-picker" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Whole years only</Heading>
<Example code={`<NepaliFiscalYearPicker smallest="year" locale="ne" />`}>
<FiscalYearOnlyDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Takes <code>value</code>, <code>defaultValue</code>, <code>onValueChange</code>, <code>name</code>, <code>required</code>, <code>locale</code>, <code>placeholder</code>, <code>className</code> and <code>id</code> like the range picker, and these:</Text>
<PropsTable label="NepaliFiscalYearPicker props" rows={[
            [
              "smallest",
              '"year" | "quarter" | "month"',
              'Smallest period on offer. Defaults to "month".',
            ],
            [
              "disabled",
              "boolean | (period) => boolean",
              "Disables the picker, or single periods.",
            ],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<Text>A fiscal year is identified by the year it starts in, and quarters and months count from 1 (Shrawan). <code>to</code> is midnight at the start of the last day, so include that whole day in a query.</Text>
<CodeBlock code={fiscal} />
            </>
          ),
        },
      ]}
    />
  )
}
