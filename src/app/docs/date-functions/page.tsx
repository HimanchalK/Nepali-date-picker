import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/date-functions")

export default function Page() {
  return (
    <DocsPage
      href="/docs/date-functions"
      sections={[
        {
          title: "Install",
          content: (
            <>
<Text>Comes with every date component. To get only the functions:</Text>
<InstallCommand item="nepali-date" />
            </>
          ),
        },
        {
          title: "Convert",
          content: (
            <>
<Text>Months count from 0 (Baishakh), like <code>Date.getMonth()</code>. Both return null for dates that don&apos;t exist or are outside 1975 to 2100 BS.</Text>
<CodeBlock code={`import { convertADToBS, convertBSToAD } from "@/lib/nepali-date"

convertADToBS(new Date(2024, 3, 13))            // { year: 2081, month: 0, day: 1 }
convertBSToAD({ year: 2081, month: 0, day: 1 }) // Date for 13 April 2024`} />
            </>
          ),
        },
        {
          title: "Format",
          content: (
            <>
<Text>Takes date-fns tokens. Returns an empty string when there is no date.</Text>
<CodeBlock code={`import { formatBSDate } from "@/lib/nepali-date"

formatBSDate(date, "PPP")        // "Baishakh 1st, 2081"
formatBSDate(date, "yyyy-MM-dd") // "2081-01-01"
formatBSDate(date, "PPP", "ne")  // "२०८१ वैशाख १"`} />
            </>
          ),
        },
        {
          title: "Parse",
          content: (
            <>
<CodeBlock code={`import { parseBSDate } from "@/lib/nepali-date"

parseBSDate("2081-01-15") // Date for 27 April 2024
parseBSDate("2081-01-32") // null, Baishakh 2081 has 31 days`} />
            </>
          ),
        },
      ]}
    />
  )
}
