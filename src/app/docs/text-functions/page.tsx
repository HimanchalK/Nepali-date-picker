import { PreetiDemo, SlugDemo, DigitsDemo } from "@/components/docs/demos/text-functions"
import { DocsPage, Example, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/text-functions")

export default function Page() {
  return (
    <DocsPage
      href="/docs/text-functions"
      sections={[
        {
          title: "Preeti to Unicode",
          content: (
            <>
<Example code={`import { preetiToUnicode } from "@/lib/nepali-preeti"

preetiToUnicode("g]kfn ;/sf/") // "नेपाल सरकार"`}>
<PreetiDemo />
</Example>
<InstallCommand item="nepali-preeti" />
<Text>For old documents and databases typed in the Preeti font. The text must be in Preeti as a whole: nothing marks where English starts, so an English word in between becomes nonsense. Read the result before you save it over the original.</Text>
            </>
          ),
        },
        {
          title: "Nepali slugs",
          content: (
            <>
<Example code={`import { nepaliSlug, toRomanNepali } from "@/lib/nepali-slug"

nepaliSlug("मेरो नाम")                    // "mero-naam"
nepaliSlug("SEE २०८३ को नतिजा!")          // "see-2083-ko-natija"
nepaliSlug(title, { maxLength: 60 })      // ends at a whole word
nepaliSlug("श्रेष्ठ", { words: { श्रेष्ठ: "shresta" } })

toRomanNepali("मेरो नाम सीता हो।")         // "mero naam sita ho."`}>
<SlugDemo />
</Example>
<InstallCommand item="nepali-slug" />
<Text>Many titles can give the same slug, and one of only symbols gives an empty one. Add an id if it must be different for each page. Spellings differ between people, so save the slug with the page, and don’t work it out again later.</Text>
            </>
          ),
        },
        {
          title: "Nepali digits",
          content: (
            <>
<Example code={`import {
  fromDevanagariDigits,
  parseNepaliNumber,
  toDevanagariDigits,
} from "@/lib/nepali-digits"

toDevanagariDigits("वडा 12")     // "वडा १२"
fromDevanagariDigits("२०८३")     // "2083"
parseNepaliNumber("१,२३,४५६.५०") // 123456.5
parseNepaliNumber("पाँच")        // null`}>
<DigitsDemo />
</Example>
<InstallCommand item="nepali-digits" />
            </>
          ),
        },
      ]}
    />
  )
}
