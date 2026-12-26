import { TableDemo } from "@/components/docs/demos/data-table"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/data-table")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/data-table"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliDataTable, type NepaliColumn } from "@/components/ui/nepali-data-table"

const columns: NepaliColumn<Student>[] = [
  { key: "name", header: "नाम" },
  { key: "village", header: "ठेगाना" },
  { key: "joined", header: "भर्ना मिति", type: "date" },
  { key: "fee", header: "शुल्क (रु.)", type: "amount", total: true },
]

<NepaliDataTable
  caption="विद्यार्थीहरू"
  columns={columns}
  rows={students}
  search
  pageSize={5}
  defaultSort={{ key: "name", direction: "asc" }}
  locale="ne"
/>`}>
<TableDemo />
</Example>
<Text>Search for “gyanu”, “chaitra” or “12500”. Press a heading to sort by it, again to turn the order around, and once more for the order the rows came in.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-data-table" />
            </>
          ),
        },
        {
          title: "Rows and columns",
          content: (
            <>
<Text>Keep <code>columns</code> and <code>rows</code> the same between renders: outside the component, or in <code>useMemo</code>. All rows are sorted and searched in the browser, which is fine for a few thousand. For more, ask your server for one page at a time.</Text>
<PropsTable label="What a column can have" rows={[
            ["key", "string", <>The property to show, or any name if there is a <code>value</code>.</>],
            ["header", "string", "The heading."],
            ["type", '"text" | "date" | "ago" | "amount" | "number"', "How to show, sort and search it. Text by default."],
            ["value", "(row) => unknown", "What to show, if it isn’t a property of the row."],
            ["cell", "(row) => ReactNode", "Draws the cell yourself, such as a badge or a link."],
            ["sortable", "boolean", "False for a column of buttons."],
            ["total", "boolean", "Adds up the column, over all pages and only what was found."],
            ["dateFormat", "string", "date-fns tokens for a date, shown in BS."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliDataTable props" rows={[
            ["columns", "NepaliColumn[]", "The columns, as above."],
            ["rows", "Row[]", "Your data. Dates are AD, as a Date or yyyy-MM-dd."],
            ["caption", "string", "Names the table for screen readers."],
            ["getRowId", "(row, index) => string | number", <>An id for each row. Its <code>id</code> by default.</>],
            ["search", "boolean", "Adds a field that searches all columns."],
            ["pageSize", "number", "Rows on a page. Without it, all are shown."],
            ["defaultSort", "{ key, direction }", 'The order to start with. The direction is "asc" or "desc".'],
            ["emptyText", "string", "What to say when there are no rows."],
            ["locale", '"en" | "ne"', "Language of the digits, dates and buttons. Defaults to English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Sort your own lists",
          content: (
            <>
<Example code={`import { compareNepali, sortNepali } from "@/lib/nepali-sort"

sortNepali(["ज्ञानु", "हरि", "क्षितिज", "कमल"])
// ["कमल", "हरि", "क्षितिज", "ज्ञानु"]

sortNepali(students, (student) => student.name)
students.sort((a, b) => compareNepali(a.name, b.name))`}>
<p lang="ne" className="text-xl">कमल, हरि, क्षितिज, ज्ञानु</p>
</Example>
<Text>A plain <code>sort()</code> puts क्ष among the क and ज्ञ among the ज, since that is how they are stored. Here they come after ह, as they are taught in school. Some dictionaries do put them under क and ज. Numbers are compared as numbers, so कक्षा २ comes before कक्षा १०.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
