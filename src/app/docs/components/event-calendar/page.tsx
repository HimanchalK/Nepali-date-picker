import { EventCalendarDemo } from "@/components/docs/demos/event-calendar"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/event-calendar")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/event-calendar"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliEventCalendar } from "@/components/ui/nepali-event-calendar"
import type { NepaliEvent } from "@/lib/nepali-events"

const events: NepaliEvent[] = [
  { id: 1, title: "त्रैमासिक परीक्षा", from: "2026-12-19", to: "2026-12-25" },
  { id: 2, title: "विद्यालय बिदा", from: "2026-12-29", holiday: true },
  { id: 3, title: "अभिभावक भेला", from: "2027-01-01T05:15:00Z", color: "seagreen" },
]

<NepaliEventCalendar events={events} locale="ne" />`}>
<EventCalendarDemo />
</Example>
<Text>Press a day to see only what is on it, and again for the whole month. On a phone, the bars become dots and the names are in the list.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-event-calendar" />
            </>
          ),
        },
        {
          title: "Holidays",
          content: (
            <>
<Text>The calendar has no holidays of its own. The government announces them each year and sometimes changes them, so a list inside a component would go wrong without anyone noticing. Pass yours as events with <code>holiday: true</code>, and their days turn red like Saturdays.</Text>
            </>
          ),
        },
        {
          title: "An event",
          content: (
            <>
<PropsTable label="What an event can have" rows={[
            ["id", "string | number", "Different for each event."],
            ["title", "string", "Its name."],
            ["from", "Date | string", <>A day, or a moment with its time. Text such as <code>…T05:15:00Z</code> is read by Nepal’s clock.</>],
            ["to", "Date | string", "The last day, which is included."],
            ["description", "string", "Shown in the list."],
            ["color", "string", 'Any CSS colour, such as "seagreen" or "var(--chart-2)". Your --primary by default.'],
            ["holiday", "boolean", "Turns its days red."],
            ["href", "string", "Where its title leads."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliEventCalendar props" rows={[
            ["events", "NepaliEvent[]", "Your events, in any order. Keep the array the same between renders."],
            ["defaultMonth", "Date", "A day in the month to open on. This month by default."],
            ["onMonthChange", "(month: Date) => void", "Called with the first day of a month, to load its events."],
            ["onSelectDate", "(date?: Date) => void", "Called when a day is chosen, and with undefined when it is let go."],
            ["renderEvent", "(event) => ReactNode", "Draws an event in the list yourself, with buttons for example."],
            ["showGregorian", "boolean", "The AD dates in small print. Shown by default."],
            ["timeZone", "string", 'Whose day it is, such as "Asia/Kathmandu".'],
            ["locale", '"en" | "ne"', "Language of the calendar. Defaults to English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Keys",
          content: (
            <>
<PropsTable label="What each key does" headings={["Key", "On", "What it does"]} rows={[
            ["↑ ↓ ← →", "a day", "Goes to the week or day beside it, over the ends of the month."],
            ["Home, End", "a day", "Goes to Sunday or Saturday."],
            ["Page Up, Page Down", "a day", "Goes to the month before or after."],
            ["Enter, Space", "a day", "Shows what is on that day."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
