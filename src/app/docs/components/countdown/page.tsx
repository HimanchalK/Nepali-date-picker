import { CountdownDemo, CountdownBoxesDemo } from "@/components/docs/demos/countdown"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/countdown")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/countdown"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCountdown } from "@/components/ui/nepali-countdown"

<NepaliCountdown until="2027-04-02" label="SEE सुरु हुन" locale="ne" />`}>
<CountdownDemo />
</Example>
<Text>A day is counted from midnight to midnight, so everybody reads the same number all day. Until the page has loaded, it shows the BS date.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-countdown" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>In boxes</Heading>
<Example code={`<NepaliCountdown
  variant="boxes"
  until="2027-01-15"
  label="भर्ना बन्द हुन"
  done="भर्ना बन्द भयो"
  locale="ne"
/>`}>
<CountdownBoxesDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliCountdown props" rows={[
            ["until", "Date | string", "A day, such as 2027-04-02, or a moment with a time."],
            ["label", "ReactNode", "What is awaited."],
            ["variant", '"text" | "boxes"', "The largest unit in words, or all of them in boxes."],
            ["done", "ReactNode", "Shown when the time has come. “Today” or “Time is up” by default."],
            ["timeZone", "string", 'The clock that says when a day begins, such as "Asia/Kathmandu".'],
            ["locale", '"en" | "ne"', "Language of the countdown. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
