import { PhoneDemo } from "@/components/docs/demos/phone-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/phone-input")

const phoneCode = `import { formatPhone, isMobilePhone, parsePhone } from "@/lib/nepali-phone"

parsePhone("984-1234567")                   // "+9779841234567", or null
parsePhone("01-4567890", { landline: true }) // "+97714567890"

formatPhone("+9779841234567")                          // "984-1234567"
formatPhone("+9779841234567", { international: true }) // "+977 984-1234567"
isMobilePhone("+97714567890")                          // false`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/phone-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliPhoneInput } from "@/components/ui/nepali-phone-input"

const [phone, setPhone] = React.useState<string>()

<NepaliPhoneInput value={phone} onValueChange={setPhone} />`}>
<PhoneDemo />
</Example>
<Text>Works with or without <code>+977</code>, and tidies the number when the field loses focus. The value is always like <code>+9779841234567</code>.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-phone-input" />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>placeholder</code>, <code>disabled</code>, <code>required</code>, <code>locale</code> and <code>className</code>. Text that can&apos;t be read stays in the field when it loses focus, marked <code>aria-invalid</code>.</Text>
<PropsTable label="NepaliPhoneInput props" rows={[
            [
              "value, defaultValue",
              "string",
              'A number like "+9779841234567". Pass undefined for no number.',
            ],
            [
              "onValueChange",
              "(value | undefined) => void",
              "Called with undefined while the text is empty or incomplete.",
            ],
            ["name", "string", "Sends the value in a form, not the text."],
            [
              "landline",
              "boolean",
              "Accepts landlines too. Defaults to false.",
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
<Text>Any ten digits starting with 96, 97, 98 or 900 count as a mobile number, so new prefixes keep working. To know that a number is in use, send it a code.</Text>
<CodeBlock code={phoneCode} />
            </>
          ),
        },
      ]}
    />
  )
}
