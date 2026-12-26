import { AvatarDemo, AvatarStackDemo } from "@/components/docs/demos/avatar"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/avatar")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/avatar"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliAvatar } from "@/components/ui/nepali-avatar"

<NepaliAvatar name="श्रेष्ठ" />
<NepaliAvatar name="Himanchal Khatiwada" src="/himanchal.jpg" />`}>
<AvatarDemo />
</Example>
<Text>The usual <code>name[0]</code> takes one character, and श्रे is four of them. It turns श्रेष्ठ into श and क्षेत्री into क. This one keeps the whole syllable.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-avatar" />,
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>In a row</Heading>
<Text>Size and shape are classes. The letters follow the size.</Text>
<Example code={`<div className="flex -space-x-2">
  {people.map((name) => (
    <NepaliAvatar key={name} name={name} className="ring-2 ring-card" />
  ))}
</div>`}>
<AvatarStackDemo />
</Example>
<Heading>Square, with two initials</Heading>
<CodeBlock code={`<NepaliAvatar name="सीता श्रेष्ठ" count={2} className="size-12 rounded-md" /> // सीश्रे`} />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes the props of a <code>span</code>. A name always gets the same colour. Set <code>style</code> or a <code>bg-</code> class with <code>!</code> for your own. If the name is written beside it, add <code>aria-hidden</code> so it isn&apos;t read twice.</Text>
<PropsTable label="NepaliAvatar props" rows={[
            ["name", "string", "Name of the person, in Nepali or English. Titles such as डा. and Mrs. are left out of the initials."],
            ["src", "string", "A photo. The initials show until it has loaded, and if it can't."],
            ["count", "1 | 2", "How many initials: the first name, then the last. By default 1 in Nepali and 2 in English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <CodeBlock code={`import { firstLetter, getInitials } from "@/lib/nepali-initials"

firstLetter("क्षेत्री")      // "क्षे"
getInitials("डा. राम थापा") // "रा"
getInitials("Ram Thapa")  // "RT"`} />
          ),
        },
      ]}
    />
  )
}
