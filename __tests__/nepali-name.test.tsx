import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { NepaliNameInput, type NepaliName } from "@/registry/nepali/ui/nepali-name-input"

const en = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name in English" })
const ne = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Name in Nepali" })
const type = (field: HTMLInputElement, value: string) => fireEvent.change(field, { target: { value } })
/** Letter by letter, as a person does. */
const typeSlowly = (text: string) => {
  for (let i = 1; i <= text.length; i++) type(en(), text.slice(0, i))
}

describe("NepaliNameInput", () => {
  it.each([
    ["Sita Shrestha", "सीता श्रेष्ठ"], ["RAM BAHADUR THAPA", "राम बहादुर थापा"], ["Himanchal Khatiwada", "हिमाञ्चल खतिवडा"],
    ["Pooja Kumari Yadav", "पूजा कुमारी यादव"],
  ])("writes %s in Nepali", (english, nepali) => {
    render(<NepaliNameInput />)
    typeSlowly(english)
    expect(en()).toHaveValue(english)
    expect(ne()).toHaveValue(nepali)
  })

  it("changes the spelling of the word being typed with the arrows", () => {
    const onValueChange = jest.fn()
    render(<NepaliNameInput onValueChange={onValueChange} />)
    typeSlowly("Ram")
    fireEvent.keyDown(en(), { key: "ArrowDown" })
    expect(ne()).toHaveValue("रम")
    type(en(), "Ram ")
    expect(screen.queryByRole("listbox")).toBeNull()
    type(en(), "Ram Thapa")
    expect(ne()).toHaveValue("रम थापा")
    expect(onValueChange).toHaveBeenLastCalledWith({ en: "Ram Thapa", ne: "रम थापा" })
  })

  it("takes a spelling with a click, and closes with Escape and on blur", () => {
    render(<NepaliNameInput />)
    typeSlowly("Hari Ram")
    fireEvent.click(screen.getByRole("option", { name: "रम" }))
    expect(ne()).toHaveValue("हरि रम")
    expect(screen.getByRole("option", { name: "रम" })).toHaveAttribute("aria-selected", "true")
    expect(fireEvent.keyDown(en(), { key: "Escape" })).toBe(false)
    expect(screen.queryByRole("listbox")).toBeNull()
    type(en(), "Hari Rama")
    fireEvent.blur(en())
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("keeps corrections, and leaves a different Nepali name alone", () => {
    render(<NepaliNameInput />)
    typeSlowly("Sita")
    type(ne(), "सिता")
    type(en(), "Sita Thapa")
    expect(ne()).toHaveValue("सिता थापा")
    type(ne(), "सिता कुमारी थापा")
    type(en(), "Sita Thapaa")
    expect(ne()).toHaveValue("सिता कुमारी थापा")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("follows a controlled value, sends both, and resets", async () => {
    function Form() {
      const [name, setName] = useState<NepaliName | null>({ en: "Ram", ne: "राम" })
      return (
        <>
          <NepaliNameInput value={name} onValueChange={setName} />
          <button onClick={() => setName(null)}>empty</button>
        </>
      )
    }
    const { unmount } = render(<Form />)
    fireEvent.click(screen.getByText("empty"))
    expect(en()).toHaveValue("")
    expect(ne()).toHaveValue("")
    unmount()

    const { container } = render(<form><NepaliNameInput name="father" defaultValue={{ en: "Hari", ne: "हरि" }} /></form>)
    const form = container.querySelector("form")!
    type(en(), "Hari Thapa")
    expect(Object.fromEntries(new FormData(form))).toEqual({ "father-en": "Hari Thapa", "father-ne": "हरि थापा" })
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(en()).toHaveValue("Hari")
    expect(ne()).toHaveValue("हरि")
  })
})
