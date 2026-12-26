import { DisplayDemo } from "@/components/docs/display-demo"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/display")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/display"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliAmount, NepaliDate } from "@/components/ui/nepali-display"
import { NepaliRelativeTime } from "@/components/ui/nepali-relative-time"

<tr>
  <td>{fee.name}</td>
  <td><NepaliDate value={fee.due} locale="ne" /></td>
  <td><NepaliRelativeTime value={fee.paidAt} locale="ne" /></td>
  <td className="text-right">
    <NepaliAmount value={fee.amount} locale="ne" sign={false} paisa />
  </td>
</tr>

// The total
<NepaliAmount value={total} locale="ne" compact />`}>
<DisplayDemo />
</Example>
<Text>Hold the pointer over a date to see it in AD, over a relative time to see its date, and over the total to see all of its digits.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-display" />,
        },
        {
          title: "Dates",
          content: (
            <>
<Text>Pass what your database or API gives you.</Text>
<CodeBlock code={`<NepaliDate value="2024-04-27" />                         // Baishakh 15th, 2081
<NepaliDate value="2024-04-27" locale="ne" />             // २०८१ वैशाख १५
<NepaliDate value="2024-04-27" dateFormat="yyyy-MM-dd" /> // 2081-01-15
<NepaliDate value="2024-04-27" showGregorian />           // Baishakh 15th, 2081 27 Apr 2024
<NepaliDate value={null} />                               // –`} />
<PropsTable label="How a date is read" headings={["Value", "Example", "Shown as"]} rows={[
            ["Text, a day", '"2024-04-27"', "That day, wherever the code runs."],
            ["Text, a moment", '"2024-04-26T20:00:00Z"', "The day it was in Nepal, 27 April, also on a server elsewhere."],
            ["number", "1714161600000", "The same."],
            ["Date", "new Date()", <>The day on the local clock, as the pickers give it. If it is a moment and your server is not in Nepal, add <code>timeZone=&quot;Asia/Kathmandu&quot;</code>.</>],
          ]}
        />
            </>
          ),
        },
        {
          title: "Relative times",
          content: (
            <>
<CodeBlock code={`<NepaliRelativeTime value={comment.createdAt} />             // 5 minutes ago
<NepaliRelativeTime value={comment.createdAt} locale="ne" /> // ५ मिनेट अघि
<NepaliRelativeTime value="2026-12-25" />                    // yesterday
<NepaliRelativeTime value={date} smallest="day" />           // today, not 9 hours ago`} />
<Text>It stays up to date while the page is open. A server can&apos;t know when its page will be read, so it writes the BS date, and the browser replaces it. Months and years are counted in the BS calendar.</Text>
            </>
          ),
        },
        {
          title: "Amounts",
          content: (
            <>
<CodeBlock code={`<NepaliAmount value={1234567} />              // Rs. 12,34,567
<NepaliAmount value={1234567} locale="ne" />  // रु. १२,३४,५६७
<NepaliAmount value={1234567} compact />      // Rs. 12.35 lakh
<NepaliAmount value={1234567} paisa />        // Rs. 12,34,567.00
<NepaliAmount value={1234567} sign={false} /> // 12,34,567`} />
<Text>In a column, align the cells to the right and use <code>paisa</code>, so that the digits line up.</Text>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>All three take <code>value</code>, <code>locale</code>, <code>className</code> and <code>fallback</code>, which is shown when there is no value and defaults to a dash. <code>NepaliDate</code> and <code>NepaliAmount</code> work in server components.</Text>
<PropsTable label="Props of the display components" headings={["Name", "Type", "Description"]} rows={[
            ["dateFormat", "string", <><code>NepaliDate</code>: date-fns tokens, shown in BS. Defaults to &quot;PPP&quot;.</>],
            ["showGregorian", "boolean", <><code>NepaliDate</code>: writes the AD date after it.</>],
            ["timeZone", "string", <><code>NepaliDate</code>, <code>NepaliRelativeTime</code>: the clock to show a moment by.</>],
            ["smallest", '"minute" | "day"', <><code>NepaliRelativeTime</code>: “day” leaves out minutes and hours.</>],
            ["compact", "boolean", <><code>NepaliAmount</code>: 12.35 lakh instead of all the digits.</>],
            ["paisa", "boolean", <><code>NepaliAmount</code>: always two decimals. Otherwise only when there are any.</>],
            ["sign", "boolean", <><code>NepaliAmount</code>: writes Rs. or रु. before it. Defaults to true.</>],
          ]}
        />
<Text>Dates outside 1975 to 2100 BS show the fallback.</Text>
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<Text>For a chart label, an email or a CSV, where there are no components.</Text>
<CodeBlock code={`import { formatRelativeTime } from "@/lib/nepali-relative-time"
import { formatCompactAmount } from "@/lib/nepali-amount"
import { formatBSDate, inTimeZone } from "@/lib/nepali-date"

formatRelativeTime(date, { locale: "ne" }) // "३ दिन अघि"
formatCompactAmount(32500000)              // "3.25 crore"
formatBSDate(inTimeZone(new Date(), "Asia/Kathmandu"), "PPP") // today, in Nepal`} />
            </>
          ),
        },
      ]}
    />
  )
}
