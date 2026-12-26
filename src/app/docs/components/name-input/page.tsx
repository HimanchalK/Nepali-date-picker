import { FatherNameDemo, NameDemo } from "@/components/docs/demos/name-input"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/name-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/name-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliNameInput, type NepaliName } from "@/components/ui/nepali-name-input"

const [name, setName] = React.useState<NepaliName>({ en: "", ne: "" })

<NepaliNameInput value={name} onValueChange={setName} />`}>
<NameDemo />
</Example>
<Text>Citizenship certificates and national IDs carry a name in both scripts. Here people type it once and check the other.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-name-input" />,
        },
        {
          title: "How it works",
          content: (
            <>
<PropsTable label="What happens as you type" headings={["You do this", "Where", "What happens"]} rows={[
            ["Type a name", "English field", "Each word is written in Nepali."],
            ["↑ ↓, or a tap", "English field", "Changes the spelling of the word you are typing: राम or रम."],
            ["Correct a word", "Nepali field", "It stays corrected, also when you go on in English."],
            ["Add or drop a word", "Nepali field", "The Nepali name is yours now, and is left alone until you empty it."],
          ]}
        />
<Text>A spelling is a suggestion. Only the person knows whether they are सीता or सिता, so let them check it. The English field is never changed.</Text>
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Someone else&apos;s name</Heading>
<Text>Turn off autofill, or the browser offers the visitor&apos;s own name.</Text>
<Example code={`<NepaliNameInput
  locale="ne"
  name="father"
  labels={{ en: "बुबाको नाम (अङ्ग्रेजीमा)", ne: "बुबाको नाम (नेपालीमा)" }}
  autoComplete="off"
/>`}>
<FatherNameDemo />
</Example>
<Heading>Names it should know</Heading>
<Text>Around 300 names and surnames are known. Add your own in Nepali, with spellings after a colon if they can&apos;t be guessed.</Text>
<CodeBlock code={`// Outside the component, so that the list stays the same.
const NAMES = ["उज्यालो", "ह्वाङ:hwang,whang"]

<NepaliNameInput words={NAMES} />`} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>required</code>, <code>disabled</code> and <code>className</code>. With <code>required</code>, both names are needed.</Text>
<PropsTable label="NepaliNameInput props" rows={[
            ["value, defaultValue", "{ en: string, ne: string }", "The name in both scripts."],
            ["onValueChange", "(value) => void", "Called with both names on every change."],
            ["name", "string", <>Sends <code>name-en</code> and <code>name-ne</code> in a form.</>],
            ["labels", "{ en: string, ne: string }", "Labels of the two fields."],
            ["placeholders", "{ en?: string, ne?: string }", "Example names, shown while the fields are empty."],
            ["words", "string[]", "More names to know."],
            ["autoComplete", "string", 'Autofill of the English field. Defaults to "name".'],
            ["locale", '"en" | "ne"', "Language of the labels and hints. Defaults to English."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
