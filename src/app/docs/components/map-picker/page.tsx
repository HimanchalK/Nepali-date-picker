import { MapDemo, ProvinceMapDemo } from "@/components/docs/demos/map-picker"
import { DocsPage, Example, Heading, PropsTable, Text } from "@/components/docs/page"
import { InstallCommand } from "@/components/site/install-command"
import { docsMetadata } from "@/lib/docs"

export const metadata = docsMetadata("/docs/components/map-picker")

export default function Page() {
  return (
    <DocsPage
      href="/docs/components/map-picker"
      sections={[
        {
          title: "Preview",
          content: (
            <>
<Example code={`import { NepaliMapPicker } from "@/components/ui/nepali-map-picker"
import { NepaliAddressPicker } from "@/components/ui/nepali-address-picker"

const [address, setAddress] = React.useState<NepaliAddress>({})

<NepaliMapPicker value={address} onValueChange={setAddress} />
<NepaliAddressPicker smallest="district" value={address} onValueChange={setAddress} />`}>
<MapDemo />
</Example>
<Text>Choose a province and the map moves in to its districts, which leaves room for a thumb. The value is the one of the <a href="/docs/components/address-picker">address picker</a>, so the two can work together, as here.</Text>
            </>
          ),
        },
        {
          title: "Install",
          content: <InstallCommand item="nepali-map-picker" />,
        },
        {
          title: "Keys",
          content: (
<PropsTable label="What each key does" headings={["Key", "On", "What it does"]} rows={[
            ["Tab", "", "Comes to the map once, not to every place on it."],
            ["↑ ↓ ← →", "a place", "Goes to the neighbour on that side."],
            ["Home, End", "a place", "Goes to the westernmost or easternmost."],
            ["A letter", "a place", "Goes to the next name that starts with it, in English or Nepali."],
            ["Enter, Space", "a place", "Chooses it."],
            ["Escape", "a district", "Goes back to the whole country."],
          ]}
        />
          ),
        },
        {
          title: "Examples",
          content: (
            <>
<Heading>Only provinces</Heading>
<Example code={`<NepaliMapPicker smallest="province" locale="ne" />`}>
<ProvinceMapDemo />
</Example>
            </>
          ),
        },
        {
          title: "Props",
          content: (
            <>
<Text>Also takes <code>id</code>, <code>disabled</code> and <code>className</code>. The colours are your <code>--primary</code>.</Text>
<PropsTable label="NepaliMapPicker props" rows={[
            ["value, defaultValue", "{ province?, district? }", "Ids, as in the address picker."],
            ["onValueChange", "(value) => void", "Called with the province, and again with the district."],
            ["smallest", '"province" | "district"', 'What to ask for. Defaults to "district".'],
            ["name", "string", <>Sends <code>name-province</code> and <code>name-district</code> in a form.</>],
            ["required", "boolean", 'Stops a form from submitting without a choice, and removes "Clear".'],
            ["locale", '"en" | "ne"', "Language of the names. Defaults to English."],
          ]}
        />
            </>
          ),
        },
        {
          title: "About the map",
          content: (
<Text>It shows all 77 districts, and the border of the official map of 2020, with Limpiyadhura. The outlines come from <a href="https://github.com/Acesmndr/nepal-geojson">nepal-geojson</a> (MIT licence) and are simplified to 26 KB. Use it to choose from, not to measure.</Text>
          ),
        },
      ]}
    />
  )
}
