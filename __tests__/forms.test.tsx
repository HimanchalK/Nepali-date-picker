import { useRef } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { searchAddress } from "@/registry/nepali/lib/nepali-address-search"
import { convertBSToAD } from "@/registry/nepali/lib/nepali-date"
import { parsePhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliApplicationForm } from "@/registry/nepali/blocks/nepali-application-form"
import { useFormReset } from "@/registry/nepali/lib/use-form-reset"
import { NepaliAddressPicker } from "@/registry/nepali/ui/nepali-address-picker"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"
import { NepaliDateInput } from "@/registry/nepali/ui/nepali-date-input"
import { NepaliDatePicker } from "@/registry/nepali/ui/nepali-date-picker"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

const reset = (form: HTMLFormElement) =>
  act(async () => {
    form.reset()
    await new Promise((done) => setTimeout(done))
  })

const find = (query: string, options?: Parameters<typeof searchAddress>[1]) =>
  searchAddress(query, options).map(({ name, address }) => name.en + (address.ward ? `-${address.ward}` : ""))

describe("searchAddress", () => {
  it.each([
    ["birtamode 5", "Birtamod Municipality-5"], ["viratnagar", "Biratnagar Metropolitan City"],
    ["katmandu", "Kathmandu Metropolitan City"], ["पोखरा ६", "Pokhara Metropolitan City-6"],
    ["बिराटनगर", "Biratnagar Metropolitan City"], ["जनकपुर-४", "Janakpurdham Sub-Metropolitan City-4"],
    ["बिर्तामोड", "Birtamod Municipality"], ["pokhra", "Pokhara Metropolitan City"],
    ["nepalganj", "Nepalgunj Sub-Metropolitan City"], ["madi chitwan", "Madi Municipality"],
  ])("finds %s", (query, place) => expect(find(query)[0]).toBe(place))

  it("lists a whole district, and only places with that ward", () => {
    expect(find("jhapa", { limit: 99 })).toHaveLength(15)
    expect(find("dharan 40")).toEqual([])
    expect(find("12")).toEqual([])
    expect(find("jhapa", { smallest: "district" })).toEqual(["Jhapa"])
  })
})

describe("address search field", () => {
  const search = () => screen.getByRole("combobox", { name: "Search for a place" })

  it("fills every field, and goes to the ward if it is missing", () => {
    const onValueChange = jest.fn()
    render(<NepaliAddressPicker search onValueChange={onValueChange} />)
    fireEvent.change(search(), { target: { value: "birtamod 5" } })
    fireEvent.keyDown(search(), { key: "Enter" })
    expect(onValueChange).toHaveBeenLastCalledWith({ province: 1, district: 4, municipality: 28, ward: 5 })
    expect(search()).toHaveValue("")

    fireEvent.change(search(), { target: { value: "damak" } })
    fireEvent.click(screen.getAllByRole("option", { name: /^Damak/ })[0])
    expect(screen.getByRole("combobox", { name: "Ward" })).toHaveFocus()
  })

  it("never submits a form with Enter", () => {
    render(<NepaliAddressPicker search />)
    fireEvent.change(search(), { target: { value: "xyzxyz" } })
    expect(fireEvent.keyDown(search(), { key: "Enter" })).toBe(false)
    expect(screen.getByText(/No place found/)).toBeInTheDocument()
  })
})

it("returns every field to its default when the form is reset", async () => {
  const date = convertBSToAD({ year: 2081, month: 0, day: 1 })!
  const { container } = render(
    <form>
      <NepaliDatePicker name="picked" defaultValue={date} />
      <NepaliDateInput name="typed" defaultValue={date} id="typed" />
      <NepaliAmountInput name="amount" defaultValue={500} id="amount" />
      <NepaliPhoneInput name="phone" id="phone" />
      <NepaliAddressPicker name="home" defaultValue={{ province: 1, district: 4 }} />
    </form>
  )
  const form = container.querySelector("form")!
  const values = () => Object.fromEntries(new FormData(form))
  const before = values()
  const change = (id: string, value: string) =>
    fireEvent.change(container.querySelector(`#${id}`)!, { target: { value } })
  change("typed", "2080-05-05")
  change("amount", "9")
  change("phone", "9841234567")
  fireEvent.change(screen.getByRole("combobox", { name: "District" }), { target: { value: "" } })
  expect(values()).not.toEqual(before)
  await reset(form)
  expect(values()).toEqual(before)
})

describe("useFormReset", () => {
  function setUp(onReset: (value: string) => void) {
    function Form() {
      const ref = useRef<HTMLInputElement>(null)
      useFormReset(ref, () => onReset(ref.current!.value))
      return <form><input ref={ref} defaultValue="before" /></form>
    }
    const { container } = render(<Form />)
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "after" } })
    return container.querySelector("form")!
  }

  it("runs after the browser has reset the fields", async () => {
    const onReset = jest.fn()
    await reset(setUp(onReset))
    expect(onReset.mock.calls).toEqual([["before"]])
  })

  it("doesn't run if the reset was prevented", async () => {
    const onReset = jest.fn()
    const form = setUp(onReset)
    form.addEventListener("reset", (event) => event.preventDefault())
    await reset(form)
    expect(onReset).not.toHaveBeenCalled()
  })
})

describe("NepaliApplicationForm", () => {
  const field = (name: string) => screen.getByRole("textbox", { name })
  const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } })
  const search = (value: string) => {
    const input = screen.getByRole("combobox", { name: /Search|खोज्नुहोस्/ })
    fireEvent.change(input, { target: { value } })
    fireEvent.keyDown(input, { key: "Enter" })
  }

  it("writes the Nepali name, and keeps corrections", () => {
    render(<NepaliApplicationForm />)
    type("Full name in English", "Sita")
    expect(field("Full name in Nepali")).toHaveValue("सीता")
    type("Full name in Nepali", "सिता")
    type("Full name in English", "Sita Thapa")
    expect(field("Full name in Nepali")).toHaveValue("सिता थापा")
  })

  it("fills in the permanent address once there is a ward", async () => {
    const { container, rerender } = render(<NepaliApplicationForm />)
    search("birtamod")
    expect(field("Permanent address")).toHaveValue("")
    fireEvent.change(screen.getByRole("combobox", { name: "Ward" }), { target: { value: "5" } })
    expect(field("Permanent address")).toHaveValue("Birtamod-5, Jhapa")
    type("Permanent address", "Birtamod-5, Jhapa, Tole 3")
    search("damak 2")
    expect(field("Permanent address")).toHaveValue("Damak-2, Jhapa, Tole 3")
    rerender(<NepaliApplicationForm locale="ne" />)
    expect(field("स्थायी ठेगाना")).toHaveValue("दमक-२, झापा, Tole 3")
    await reset(container.querySelector("form")!)
    expect(field("स्थायी ठेगाना")).toHaveValue("")
    search("damak 2")
    expect(field("स्थायी ठेगाना")).toHaveValue("दमक-२, झापा")
  })
})

describe("values from form libraries", () => {
  it("takes null, and an empty phone number, as empty", () => {
    const onValueChange = jest.fn()
    const { container } = render(
      <>
        <NepaliDatePicker value={null} />
        <NepaliAmountInput value={null} id="amount" />
        <NepaliPhoneInput value="" onValueChange={onValueChange} id="phone" />
      </>
    )
    const phone = container.querySelector<HTMLInputElement>("#phone")!
    fireEvent.change(phone, { target: { value: "98" } })
    expect(phone).toHaveValue("98")
    expect(container.querySelector("#amount")).toHaveValue("")
  })

  it("shows a stored number without its country code", () => {
    render(<NepaliPhoneInput defaultValue="9841234567" />)
    expect(screen.getByRole("textbox")).toHaveValue("984-1234567")
    expect(parsePhone("\u202a+977 984\u20131234567\u202c")).toBe("+9779841234567")
  })
})

it("deletes the digit before a comma in an amount", () => {
  render(<NepaliAmountInput defaultValue={1234} />)
  const input = screen.getByRole<HTMLInputElement>("textbox")
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
  act(() => {
    setter.call(input, "1234")
    input.setSelectionRange(1, 1)
    input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "deleteContentBackward" }))
  })
  expect(input).toHaveValue("234")
})

it("reads the chosen date after the label", () => {
  const date = convertBSToAD({ year: 2081, month: 0, day: 1 })!
  render(<><label htmlFor="d">Joined on</label><NepaliDatePicker id="d" value={date} /></>)
  expect(screen.getByRole("button", { name: "Joined on" })).toHaveAccessibleDescription("Baishakh 1st, 2081")
})
