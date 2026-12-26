import { ActivityDemo, AttendanceDemo } from "@/components/docs/demos/activity-graph"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/activity-graph")

const activityInEnglish = `import { NepaliActivityGraph } from "@/components/ui/nepali-activity-graph"

<NepaliActivityGraph
  aria-label="Time spent reading"
  days={[{ date: "2026-12-26", count: 3 }, …]}
  formatCount={(count) => \`\${count} hours\`}
/>`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/activity-graph"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example en={activityInEnglish} code={`import { NepaliActivityGraph } from "@/components/ui/nepali-activity-graph"

<NepaliActivityGraph
  aria-label="पढेको समय"
  days={[{ date: "2026-12-26", count: 3 }, …]}
  formatCount={(count) => \`\${toDevanagariDigits(count)} घण्टा\`}
  locale="ne"
/>`}>
<ActivityDemo />
</Example>
<Text>Point at a day, press it, or go from day to day with the arrow keys. Where there is no room for a year, it scrolls and starts at the newest month.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-activity-graph" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Attendance</Heading>
<Example code={`const PRESENT = { color: "oklch(0.7 0.15 155)", label: "Present" }
const ABSENT = { color: "oklch(0.62 0.21 25)", label: "Absent" }

<NepaliActivityGraph
  aria-label="Attendance"
  months={4}
  days={[
    { date: "2026-12-24", count: 1, ...PRESENT },
    { date: "2026-12-25", count: 1, ...ABSENT },
  ]}
  formatCount={() => "No class"}
  legend={[PRESENT, ABSENT]}
/>`}>
<AttendanceDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliActivityGraph props" rows={[
            ["days", "{ date, count, color?, label? }[]", "Days without anything can be left out. Several of the same day are added up."],
            ["aria-label", "string", "Names the graph for screen readers."],
            ["months", "number", "How many BS months to show. 12 by default."],
            ["until", "Date", "A day in the last month to show. Today by default."],
            ["max", "number", "The count of the darkest shade. The highest one there is by default."],
            ["formatCount", "(count) => string", "Says a count in words, such as “3 hours”."],
            ["legend", "{ color, label }[]", "What your colours mean, in place of “Less” to “More”."],
            ["onSelectDate", "(date: Date) => void", "Called when a day is pressed."],
            ["timeZone", "string", 'Whose day it is, such as "Asia/Kathmandu".'],
            ["locale", '"en" | "ne"', "Language of the graph. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
