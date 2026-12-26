import { AmountDemo, NepaliAmountDemo } from "@/components/docs/demos/amount-input"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/amount-input")

const amountCode = `import { amountInWords, formatAmount, parseAmount } from "@/lib/nepali-amount"

formatAmount(1234567)      // "12,34,567"
formatAmount(1234.5, "ne") // "१,२३४.५०"
parseAmount("रु. १,२३४/-")  // 1234, or null if it is not an amount

amountInWords(150000)       // "One lakh fifty thousand rupees only"
amountInWords(150000, "ne") // "एक लाख पचास हजार रुपैयाँ मात्र"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/amount-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliAmountInput } from "@/components/ui/nepali-amount-input"

const [amount, setAmount] = React.useState<number | undefined>(1250000)

<NepaliAmountInput value={amount} onValueChange={setAmount} words />`}>
<AmountDemo />
</Example>
<Text>The value is an ordinary number, in rupees.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-amount-input" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Whole rupees, in Nepali</Heading>
<Example fixed code={`<NepaliAmountInput locale="ne" defaultValue={45500} paisa={false} words />`}>
<NepaliAmountDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>placeholder</code>, <code>disabled</code>, <code>required</code> and <code>className</code>. Negative amounts can&apos;t be typed.</Text>
<PropsTable label="NepaliAmountInput props" rows={[
            [
              "value, defaultValue",
              "number",
              "Amount in rupees. Pass undefined for no amount.",
            ],
            [
              "onValueChange",
              "(value | undefined) => void",
              "Called when the amount changes, and with undefined when emptied.",
            ],
            [
              "paisa",
              "boolean",
              "Accepts two decimals. Defaults to true.",
            ],
            [
              "words",
              "boolean",
              "Writes the amount in words below the field. Defaults to false.",
            ],
            ["locale", '"en" | "ne"', "Language of the digits and words."],
            [
              "name",
              "string",
              'Sends a plain number in a form, such as "123456.5".',
            ],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<Text>Amounts up to 99 kharab are supported. Larger ones, and negative ones in words, give an empty string.</Text>
<CodeBlock code={amountCode} />
            </>
          ),
        },
      ]}
    />
  )
}
