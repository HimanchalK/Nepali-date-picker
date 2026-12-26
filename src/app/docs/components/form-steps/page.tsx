import { StepFormDemo, StepsDemo } from "@/components/docs/demos/form-steps"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/form-steps")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/form-steps"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliStepForm } from "@/components/ui/nepali-form-steps"

<NepaliStepForm
  locale="ne"
  steps={[
    { label: "विद्यार्थी", content: <StudentFields /> },
    { label: "अभिभावक", content: <ParentFields /> },
    { label: "ठेगाना", content: <NepaliAddressPicker name="address" locale="ne" /> },
  ]}
  onSubmit={(event) => {
    event.preventDefault()
    send(new FormData(event.currentTarget))
  }}
/>`}>
<StepFormDemo />
</Example>
<Text>“Next” checks the fields of the step with the browser’s own rules, such as <code>required</code>. All steps stay in one form, so going back loses nothing, and the data is sent once, at the end. A server action in <code>action</code> works too.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-form-steps" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Only the steps</Heading>
<Example code={`import { NepaliSteps } from "@/components/ui/nepali-form-steps"

<NepaliSteps
  current={step}
  onStepChange={setStep}
  steps={[{ label: "Apply" }, { label: "Upload" }, { label: "Pay" }, { label: "Done" }]}
/>`}>
<StepsDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<PropsTable label="NepaliStepForm props" rows={[
            ["steps", "{ label, content }[]", "The name of each step, and its fields."],
            ["onSubmit", "(event) => void", "Called at the end, once every step is right."],
            ["onStepChange", "(step: number) => void", "Called with the step that is gone to, from 0."],
            ["submitLabel", "string", "Text of the last button."],
            ["isPending", "boolean", "Turns the buttons off while the form is being sent."],
            ["locale", '"en" | "ne"', "Language of the steps and buttons. Defaults to English."],
          ]}
        />
<PropsTable label="NepaliSteps props" rows={[
            ["steps", "{ label }[]", "The names. On a narrow screen only the current one is shown."],
            ["current", "number", "The step it is at, from 0."],
            ["onStepChange", "(step: number) => void", "Makes the steps before it buttons, to go back."],
          ]}
        />
            </>
          ),
        },
      ]}
    />
  )
}
