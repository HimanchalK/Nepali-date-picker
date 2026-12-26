import { WheelDemo, WheelPopoverDemo } from "@/components/docs/demos/wheel-picker"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/wheel-picker")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/wheel-picker"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliWheelPicker } from "@/components/ui/nepali-wheel-picker"
import { parseBSDate } from "@/lib/nepali-date"

<NepaliWheelPicker
  name="dob"
  startAt={parseBSDate("2060-01-01")!}
  max={new Date()}
  locale="ne"
/>`}>
<WheelDemo />
</Example>
<Text>Swipe or scroll a wheel, or press a row. There is no date until a wheel is turned, so nobody sends a birthday they didn’t choose. For a date near today, the <a href="/docs/components/date-picker">date picker</a> is quicker.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-wheel-picker" />
            </>
          ),
        },
        {
          title: "Keys",
          content: (
            <>
<PropsTable label="What each key does" headings={["Key", "On", "What it does"]} rows={[
            ["↑ ↓", "a wheel", "Turns it by one."],
            ["Page Up, Page Down", "a wheel", "Turns it by ten."],
            ["Home, End", "a wheel", "Goes to the first or last."],
            ["← →", "a wheel", "Goes to the wheel beside it."],
            ["2055, or ma", "a wheel", "Goes to what you type, in either script."],
            ["Enter, Space", "a wheel", "Takes the date it stands on."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>In a popover</Heading>
<Example code={`<Popover>
  <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
    {date ? formatBSDate(date) : "Date of birth"}
  </PopoverTrigger>
  <PopoverContent aria-label="Date of birth" className="w-80 p-0">
    <NepaliWheelPicker value={date} onValueChange={setDate} className="border-0" />
  </PopoverContent>
</Popover>`}>
<WheelPopoverDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>disabled</code>, <code>className</code> and the <code>aria</code> props of a field.</Text>
<PropsTable label="NepaliWheelPicker props" rows={[
            ["value, defaultValue", "Date", "The date, as an ordinary AD Date."],
            ["onValueChange", "(date?: Date) => void", "Called when a wheel stops, and with undefined on “Clear”."],
            ["min, max", "Date", "First and last date. The wheels turn back to them."],
            ["startAt", "Date", "Where the wheels stand while there is no date. 1 Baishakh 2060 by default."],
            ["name", "string", "Sends the AD date in a form, as yyyy-MM-dd."],
            ["required", "boolean", "Stops a form from submitting without a date, and removes “Clear”."],
            ["locale", '"en" | "ne"', "Language of the wheels. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
