import { TimelineDemo, TimelineGroupDemo } from "@/components/docs/demos/timeline"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/timeline")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/timeline"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliTimeline } from "@/components/ui/nepali-timeline"

<NepaliTimeline
  locale="ne"
  showGregorian
  items={[
    { id: 1, title: "निवेदन दर्ता", date: "2026-12-02", description: "दर्ता नं. २३४" },
    { id: 2, title: "कागजात जाँच", date: "2026-12-14" },
    { id: 3, title: "अन्तर्वार्ता", date: "2026-12-24", status: "current" },
    { id: 4, title: "स्वीकृति", status: "upcoming" },
  ]}
/>`}>
<TimelineDemo />
</Example>
<Text>It has no state, so it works in a server component.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-timeline" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>By year, with icons</Heading>
<Example code={`<NepaliTimeline
  groupBy="year"
  dateFormat="MMMM d"
  items={[
    { id: 1, title: "Joined as a trainee", date: "2024-05-02", icon: <UserPlusIcon /> },
    { id: 2, title: "Finished the training", date: "2024-08-20", icon: <GraduationCapIcon /> },
    { id: 3, title: "Promoted to officer", date: "2025-07-17", icon: <AwardIcon /> },
  ]}
/>`}>
<TimelineGroupDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliTimeline props" rows={[
            ["items", "TimelineItem[]", <>Each has an <code>id</code> and a <code>title</code>, and can have a <code>date</code>, <code>description</code>, <code>status</code> and <code>icon</code>. Drawn in the order you give them.</>],
            ["status", '"done" | "current" | "upcoming"', 'Of an item. "done" by default.'],
            ["groupBy", '"month" | "year"', "Writes a heading where a new BS month or year starts."],
            ["dateFormat", "string", "date-fns tokens, shown in BS."],
            ["showGregorian", "boolean", "Writes the AD date too."],
            ["timeZone", "string", "The clock to show a moment by."],
            ["locale", '"en" | "ne"', "Language of the dates. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
