import { CalendarDemo } from "@/components/docs/demos/calendar"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/calendar")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/calendar"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCalendar } from "@/components/ui/nepali-calendar"

const [date, setDate] = React.useState<Date>()

<NepaliCalendar
  mode="single"
  selected={date}
  onSelect={setDate}
  captionLayout="dropdown"
/>`}>
<CalendarDemo />
</Example>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-calendar" />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Takes the props of <a href="https://daypicker.dev">React DayPicker</a>, such as <code>mode</code>, <code>selected</code>, <code>onSelect</code> and <code>classNames</code>, and these two:</Text>
<PropsTable label="NepaliCalendar props" rows={[
            [
              "locale",
              '"en" | "ne"',
              "Language and digits. Defaults to English.",
            ],
            [
              "showGregorian",
              "boolean",
              "Shows AD dates in small print. Defaults to true. The pickers take it too.",
            ],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
