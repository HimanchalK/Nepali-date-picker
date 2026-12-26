import { AddressDemo, AddressSearchDemo, DistrictDemo } from "@/components/docs/demos/address-picker"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { CodeBlock } from "@/components/docs/code-block"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/address-picker")

const addressCode = `import {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  formatNepaliAddress,
  formatShortAddress,
} from "@/lib/nepali-address"

const pokhara = MUNICIPALITIES.find(({ name }) => name.en === "Pokhara")
// { id, district, wards: 33, name: { en, ne }, fullName: { en, ne } }

formatNepaliAddress(address)       // "Pokhara Metropolitan City-6, Kaski, Gandaki Province"
formatNepaliAddress(address, "ne") // "पोखरा महानगरपालिका-६, कास्की, गण्डकी प्रदेश"
formatShortAddress(address)        // "Pokhara-6, Kaski"`

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/address-picker"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"

const [address, setAddress] = React.useState<NepaliAddress>({})

<NepaliAddressPicker value={address} onValueChange={setAddress} />`}>
<AddressDemo />
</Example>
<Text>The value holds ids, which stay the same in both languages and are safe to store.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: (
            <>
<InstallCommand item="nepali-address-picker" />
            </>
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Search</Heading>
<Text>Finds a place by its name, in either script, and fills in the province and district. Add a number for the ward: try <code>birtamod 5</code> or <code>पोखरा ६</code>. Common spellings and small typing mistakes are forgiven.</Text>
<Example code={`<NepaliAddressPicker search />`}>
<AddressSearchDemo />
</Example>
<Heading>Stop at the district</Heading>
<Text><code>smallest</code> can be a province, district, municipality or ward.</Text>
<Example code={`<NepaliAddressPicker smallest="district" locale="ne" />`}>
<DistrictDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>The value is <code>{"{ province, district, municipality, ward }"}</code>, where any part can be missing. Rural municipalities count as municipalities.</Text>
<PropsTable label="NepaliAddressPicker props" rows={[
            [
              "value, defaultValue",
              "NepaliAddress",
              "Ids of the chosen places. Pass {} for no address.",
            ],
            [
              "onValueChange",
              "(value) => void",
              "Called on every choice, so the address is incomplete at first.",
            ],
            ["search", "boolean", "Adds a field that finds a place by name."],
            [
              "smallest",
              '"province" | "district" | "municipality" | "ward"',
              'The last field to show. Defaults to "ward".',
            ],
            [
              "name",
              "string",
              "Sends the ids in a form, as name-province, name-district, name-municipality and name-ward.",
            ],
            [
              "required",
              "boolean",
              "Stops a form from submitting until every field is filled.",
            ],
            ["locale", '"en" | "ne"', "Language and digits. Defaults to English."],
            ["disabled", "boolean", "Disables every field."],
          ]}
        />
            </>
          ),
        },
        {
          title: "Functions",
          content: (
            <>
<Text>The lists hold all 7 provinces, 77 districts, 753 local levels and their 6,743 wards. They add about 16 KB to your bundle, compressed.</Text>
<CodeBlock code={addressCode} />
            </>
          ),
        },
      ]}
    />
  )
}
