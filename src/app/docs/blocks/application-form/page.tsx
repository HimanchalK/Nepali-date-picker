import { DocsPage, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"
import { NepaliApplicationForm } from "@/registry/nepali/blocks/nepali-application-form"

export const metadata = docsMetadata("/docs/blocks/application-form")

const usage = `import { NepaliApplicationForm } from "@/components/nepali-application-form"

async function apply(form: FormData) {
  "use server"
  form.get("name-ne")      // "सीता श्रेष्ठ"
  form.get("birth-date")   // "1998-07-28", in AD
  form.get("phone")        // "+9779841234567"
  form.get("address-ward") // "5"
  form.get("permanent-address") // "Birtamod-5, Jhapa"
  form.get("salary")       // "45000"
}

<NepaliApplicationForm action={apply} />
<NepaliApplicationForm action={apply} locale="ne" />`

export default function Page() {
  return (
    <DocsPage
      href="/docs/blocks/application-form"
      sections={[
        {
          title: "Preview",
          content: (
            <div className="rounded-lg border bg-card p-5 sm:p-8">
              <NepaliApplicationForm />
            </div>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-application-form" />
<Text>This adds the form and every field in it. Remove what you don&apos;t need: it is your file now.</Text>
<Text>The Nepali name follows the English one, and the permanent address follows the lists above it. Both can be edited, and what you correct is kept.</Text>
            </>
          ),
        },
        {
          title: "Use",
          content: (
            <>
<Text>It is a plain form, so it works with a server action or your own <code>onSubmit</code>. The browser checks the required fields. Check the values again on the server.</Text>
<CodeBlock code={usage} />
            </>
          ),
        },
      ]}
    />
  )
}
