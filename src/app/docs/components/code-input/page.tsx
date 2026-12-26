import { CodeDemo } from "@/components/docs/demos/code-input"
import { DocsPage, Example, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/code-input")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/code-input"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliCodeInput } from "@/components/ui/nepali-code-input"

<NepaliCodeInput
  value={code}
  onValueChange={setCode}
  onComplete={(code) => verify(code)}
  onResend={() => sendCode(phone)}
  resendAfter={30}
  locale="ne"
/>`}>
<CodeDemo />
</Example>
<Text>Type <code>123456</code> or <code>१२३४५६</code>, or paste a whole message with the code in it. You always get English digits. Phones offer the code from the message by themselves.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-code-input" />
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>disabled</code>, <code>className</code> and the <code>aria</code> props of a field.</Text>
<PropsTable label="NepaliCodeInput props" rows={[
            ["length", "number", "How many digits. 6 by default."],
            ["value, defaultValue", "string", "The code, in English digits."],
            ["onValueChange", "(value: string) => void", "Called with every digit."],
            ["onComplete", "(code: string) => void", "Called once the last digit is in."],
            ["onResend", "() => void | Promise", "Adds “Send again”. If the promise fails, one can try again at once."],
            ["resendAfter", "number", "Seconds to wait before sending again. 60 by default."],
            ["name, required", "string, boolean", "For a form. A code that is too short is not accepted."],
            ["locale", '"en" | "ne"', "Language of the digits and buttons. Defaults to English."],
          ]}
        />
<Text>The countdown is only for people. Your server should also limit how often it sends a code, and how often one can be tried.</Text>
            </>
          ),
        },
      ]}
    />
  )
}
