import { TextAreaDemo, TextDemo } from "@/components/docs/demos/text-input"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/text-input")

const wordsCode = `// Outside the component, so that the list stays the same.
const STAFF = ["बिर्सना", "उज्यालो", "ह्वाङ:hwang,whang"]

<NepaliTextInput words={STAFF} />`

const functionsCode = `import { followText, suggestWords, toNepaliText, transliterate } from "@/lib/nepali-text"

toNepaliText("mero naam sita ho") // "मेरो नाम सीता हो"
suggestWords("thulo")             // ["ठूलो", "थुलो", "ठुलो"]
transliterate("ThUlo")            // "थूलो", by the rules alone

// A name asked for in both scripts. Corrected words stay corrected.
followText("सिता", "sita", "sita thapa") // "सिता थापा"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/text-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliTextInput } from "@/components/ui/nepali-text-input"

const [name, setName] = React.useState("")

<NepaliTextInput value={name} onValueChange={setName} />`}>
<TextDemo />
</Example>
<Text>Type the way you would in a chat. Space takes the first spelling, and the ↑ and ↓ keys choose another. Nothing is sent anywhere: the words and rules are part of the component.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-text-input" />,
        },
        {
          title: "Keys",
          content: (
            <>
<PropsTable label="What each key does" headings={["Key", "In a word", "What it does"]} rows={[
            ["Space", "any sign too", "Takes the marked spelling and goes on."],
            ["↑ ↓", "", "Mark another spelling."],
            ["Enter", "", "Takes the marked spelling, without sending the form."],
            ["Escape", "", "Keeps English letters until the next space, for a brand or an email."],
            ["Ctrl+Z", "after it", "Brings back what you typed."],
            ["|", "", "Writes the danda, ।"],
          ]}
        />
<Text>Phones work too: the spellings can be tapped. Text from a Nepali keyboard, and pasted text, is left as it is. So are abbreviations in capitals, such as NGO.</Text>
            </>
          ),
        },
        {
          title: "Keyboard layout",
          content: (
            <>
<Text>The menu in the field offers Nepali by sound, English, and the Romanized Unicode layout, where each key is one letter: <code>nepalI</code> gives नेपाली. There are no spellings to choose from. You can see and practise the keys at <a href="https://sajilotyping.com/mappings" className="underline underline-offset-4">Sajilo Typing</a>.</Text>
<CodeBlock code={`<NepaliTextInput defaultScript="layout" />`} />
            </>
          ),
        },
        {
          title: "Spelling exactly",
          content: (
            <>
<Text>Around 1,800 common words, names and places are known however they are spelled, also with endings: <code>ramko</code> gives रामको. Other words follow these rules. The ones you need are mostly the capitals.</Text>
<PropsTable label="Spelling rules" headings={["Type", "Get", "Example"]} rows={[
            ["aa, ii, uu", "ा, ी, ू", "raamro, राम्रो"],
            ["T Th D Dh N", "ट ठ ड ढ ण", "paaTan, पाटन. Not at the start of a word, where a capital is a habit."],
            ["ch, chh", "च, छ", "chhaataa, छाता"],
            ["sh, Sh, s", "श, ष, स", "bhaaShaa, भाषा"],
            ["ksh or x, gy", "क्ष, ज्ञ", "vigyaan, विज्ञान"],
            ["Ri", "ृ", "hRidaya, हृदय"],
            ["M, ~, H", "ं, ँ, ः", "gaau~, गाउँ"],
            ["\\\\ after a consonant", "्", "mahaan\\, महान्"],
          ]}
        />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Several lines</Heading>
<Example code={`<NepaliTextInput locale="ne" rows={4} />`}>
<TextAreaDemo />
</Example>
<Heading>Your own words</Heading>
<Text>Names from your data are suggested before anything else. Write them in Nepali. If a word is typed in a way that can&apos;t be guessed, add the spellings after a colon.</Text>
<CodeBlock code={wordsCode} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes the props of an <code>input</code>, such as <code>name</code>, <code>required</code>, <code>maxLength</code>, <code>readOnly</code>, <code>onBlur</code> and <code>ref</code>.</Text>
<PropsTable label="NepaliTextInput props" rows={[
            ["value, defaultValue", "string", "The text."],
            [
              "onValueChange",
              "(value) => void",
              "Called on every change. The word being typed is still in English letters until it is chosen or the field loses focus.",
            ],
            ["rows", "number", "Makes it a text area with this many lines."],
            [
              "defaultScript",
              '"ne" | "en" | "layout"',
              'How to type at first: Nepali by sound, English, or the Romanized keyboard layout. The menu in the field switches it. Defaults to "ne".',
            ],
            ["words", "string[]", "More words to know."],
            ["locale", '"en" | "ne"', "Language of the menu and hints. Defaults to English."],
            ["hint", "boolean", "Tells how to type in an empty field, until a word was written. On by default."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: <CodeBlock code={functionsCode} />,
        },
      ]}
    />
  )
}
