import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import {
  DISTRICTS,
  MUNICIPALITIES,
  PROVINCES,
  formatNepaliAddress,
  type NepaliAddress,
} from "@/registry/nepali/lib/nepali-address"
import { MUNICIPALITY_ROWS } from "@/registry/nepali/lib/nepali-address-data"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"

const byName = <T extends { name: { en: string } }>(places: readonly T[], name: string) =>
  places.find((place) => place.name.en === name)!

const pokhara = byName(MUNICIPALITIES, "Pokhara")
const kaski = byName(DISTRICTS, "Kaski")
const gandaki = byName(PROVINCES, "Gandaki")
const address = { province: gandaki.id, district: kaski.id, municipality: pokhara.id, ward: 6 }

describe("data", () => {
  it("has the official number of places", () => {
    expect([PROVINCES.length, DISTRICTS.length, MUNICIPALITIES.length]).toEqual([7, 77, 753])
    expect(MUNICIPALITIES.reduce((sum, { wards }) => sum + wards, 0)).toBe(6743)
    const kinds = [1, 2, 3, 4].map((kind) => MUNICIPALITY_ROWS.filter((row) => row[2] === kind).length)
    expect(kinds).toEqual([6, 11, 276, 460])
    const districts = PROVINCES.map(({ id }) => DISTRICTS.filter((d) => d.province === id).length)
    expect(districts).toEqual([14, 8, 13, 11, 12, 10, 9])
  })

  it("has unique ids, and names that are unique in their district", () => {
    for (const places of [PROVINCES, DISTRICTS, MUNICIPALITIES])
      expect(new Set(places.map(({ id }) => id)).size).toBe(places.length)
    for (const { id } of DISTRICTS) {
      const places = MUNICIPALITIES.filter(({ district }) => district === id)
      expect(places.length).toBeGreaterThan(0)
      for (const locale of ["en", "ne"] as const)
        expect(new Set(places.map(({ name }) => name[locale])).size).toBe(places.length)
    }
  })

  it("is cleanly spelled", () => {
    for (const { name } of [...PROVINCES, ...DISTRICTS, ...MUNICIPALITIES]) {
      expect(name.en).toMatch(/^[A-Z][A-Za-z. -]*[a-z]$/)
      expect(name.ne).toMatch(/^[ऀ-ॣ. -]+$/)
      // Vowel signs typed as two characters look right but don't match in a search.
      expect(name.ne).not.toMatch(/ा[ेै]/)
    }
  })
})

describe("formatNepaliAddress", () => {
  it("writes the address in either language", () => {
    expect(formatNepaliAddress(address)).toBe("Pokhara Metropolitan City-6, Kaski, Gandaki Province")
    expect(formatNepaliAddress(address, "ne")).toBe("पोखरा महानगरपालिका-६, कास्की, गण्डकी प्रदेश")
  })
  it("leaves out missing and unknown parts", () => {
    expect(formatNepaliAddress({ province: gandaki.id, district: kaski.id })).toBe("Kaski, Gandaki Province")
    expect(formatNepaliAddress({ municipality: 9999, ward: 3 })).toBe("")
    expect(formatNepaliAddress({})).toBe("")
  })
})

describe("NepaliAddressPicker", () => {
  const field = (name: string) => screen.getByRole<HTMLSelectElement>("combobox", { name })
  const choose = (name: string, option: string) =>
    fireEvent.change(field(name), { target: { value: [...field(name).options].find((o) => o.text === option)!.value } })
  const texts = (name: string) => [...field(name).options].map((o) => o.text)

  it("narrows each field by the one above", () => {
    const onValueChange = jest.fn()
    render(<NepaliAddressPicker onValueChange={onValueChange} />)
    expect(field("District")).toBeDisabled()
    choose("Province", "Gandaki")
    expect(texts("District")).toHaveLength(12)
    choose("District", "Kaski")
    expect(texts("Municipality")).toEqual([
      "Select", "Annapurna Rural Municipality", "Machhapuchchhre Rural Municipality",
      "Madi Rural Municipality", "Pokhara Metropolitan City", "Rupa Rural Municipality",
    ])
    choose("Municipality", "Pokhara Metropolitan City")
    expect(texts("Ward")).toHaveLength(34)
    choose("Ward", "6")
    expect(onValueChange).toHaveBeenLastCalledWith(address)
  })

  it("drops the fields below a change", () => {
    const onValueChange = jest.fn()
    render(<NepaliAddressPicker defaultValue={address} onValueChange={onValueChange} />)
    choose("District", "Manang")
    expect(onValueChange).toHaveBeenLastCalledWith({ province: gandaki.id, district: byName(DISTRICTS, "Manang").id })
    expect(field("Ward")).toBeDisabled()
    choose("Province", "Select")
    expect(onValueChange).toHaveBeenLastCalledWith({})
  })

  it("follows a controlled value, including a reset", () => {
    function Form() {
      const [value, setValue] = useState<NepaliAddress | undefined>(address)
      return (
        <>
          <NepaliAddressPicker locale="ne" value={value} onValueChange={setValue} />
          <button onClick={() => setValue(undefined)}>Reset</button>
        </>
      )
    }
    render(<Form />)
    expect(field("वडा").selectedOptions[0].text).toBe("६")
    fireEvent.click(screen.getByRole("button"))
    expect(field("प्रदेश")).toHaveValue("")
  })

  it("submits ids, and needs every field when required", () => {
    const { container } = render(<form><NepaliAddressPicker name="home" required smallest="municipality" /></form>)
    const form = container.querySelector("form")!
    expect(screen.queryByRole("combobox", { name: "Ward" })).toBeNull()
    choose("Province", "Gandaki")
    choose("District", "Kaski")
    expect(form.checkValidity()).toBe(false)
    choose("Municipality", "Pokhara Metropolitan City")
    expect(form.checkValidity()).toBe(true)
    expect(Object.fromEntries(new FormData(form))).toEqual({
      "home-province": String(gandaki.id), "home-district": String(kaski.id), "home-municipality": String(pokhara.id),
    })
  })
})
