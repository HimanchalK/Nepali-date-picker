import { ProductSearchDemo, SearchDemo } from "@/components/docs/demos/search"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/search")

const functionsCode = `import { createSearchIndex, searchIndex, searchNepali } from "@/lib/nepali-search"

searchNepali(students, "shrestha") // the students called श्रेष्ठ, best match first

// For many searches in one list, work out its spellings once.
const index = createSearchIndex(students)
searchIndex(index, "sita shr")`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/search"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliSearch } from "@/components/ui/nepali-search"

// Outside the component, or in state, so that the list stays the same.
const STUDENTS = [
  { value: "103", label: "अनिता श्रेष्ठ", description: "कक्षा ६, रोल नं. ४" },
  { value: "102", label: "राम बहादुर थापा", description: "कक्षा ५, रोल नं. २" },
]

const [student, setStudent] = React.useState<string>()

<NepaliSearch options={STUDENTS} value={student} onValueChange={setStudent} />`}>
<SearchDemo />
</Example>
<Text>Your list can be in Nepali, English or both, and so can the search. The search runs in the browser: nothing is sent anywhere.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-search" />,
        },
        {
          title: "What it finds",
          content: (
            <>
<PropsTable label="What a search finds" headings={["Type", "Finds", "Why"]} rows={[
            ["shrestha", "श्रेष्ठ", "Spelled as people write it in English."],
            ["deepak, dipak", "दीपक", "The spellings of one sound are the same."],
            ["सिता", "सीता", "So are short and long vowels, and स, श and ष."],
            ["गीता", "Gita", "Nepali finds English too."],
            ["sita shr", "सीता श्रेष्ठ", "Words can be in any order, and half typed."],
            ["khatiwda", "खतिवडा", "One wrong or missing letter is forgiven, if nothing else is found."],
            ["5", "कक्षा ५", "Digits match in either script."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Other names for a thing</Heading>
<Text><code>keywords</code> are searched but not shown, so “rice” finds चामल. An option can be <code>disabled</code>.</Text>
<Example code={`const PRODUCTS = [
  { value: "rice", label: "चामल", description: "रु. २,१५० प्रति बोरा", keywords: ["rice"] },
  { value: "tea", label: "चियापत्ती", description: "सकियो", keywords: ["tea"], disabled: true },
]

<NepaliSearch locale="ne" options={PRODUCTS} />`}>
<ProductSearchDemo />
</Example>
<Heading>Plain strings</Heading>
<CodeBlock code={`const SUBJECTS = ["नेपाली", "गणित", "विज्ञान"]

<NepaliSearch options={SUBJECTS} name="subject" required />`} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>placeholder</code>, <code>disabled</code> and <code>className</code>.</Text>
<PropsTable label="NepaliSearch props" rows={[
            [
              "options",
              "(SearchOption | string)[]",
              <>What to choose from: <code>value</code> and <code>label</code>, and if you like <code>description</code>, <code>keywords</code> and <code>disabled</code>. Keep the array the same between renders.</>,
            ],
            ["value, defaultValue", "string", "The value of the chosen option. Pass undefined or null for none."],
            ["onValueChange", "(value | undefined) => void", "Called when an option is chosen, and with undefined when the field is emptied."],
            ["name", "string", "Sends the chosen value in a form."],
            ["required", "boolean", 'Stops a form from submitting without a choice, and removes the "Clear" button.'],
            ["limit", "number", "The most options to show at once. Defaults to 50. The search still covers all of them."],
            ["emptyText", "string", "What to say when nothing is found."],
            ["locale", '"en" | "ne"', "Language of the hints. Defaults to English. It makes no difference to the search."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<Text>The search works without React, for a table filter or on a server.</Text>
<CodeBlock code={functionsCode} />
            </>
          ),
        },
      ]}
    />
  )
}
