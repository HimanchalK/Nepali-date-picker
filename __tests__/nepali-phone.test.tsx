import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import { formatPhone, isMobilePhone, parsePhone } from "@/registry/nepali/lib/nepali-phone"
import { NepaliPhoneInput } from "@/registry/nepali/ui/nepali-phone-input"

describe("parsePhone", () => {
  it.each([
    "9841234567", "984-1234567", "+977 984-1234567", "+977-9841234567", "9779841234567", "00977 9841234567", "09841234567", " ९८४१२३४५६७ ",
  ])("reads %j", (text) => expect(parsePhone(text)).toBe("+9779841234567"))

  it("accepts prefixes old and new", () => {
    for (const prefix of ["961", "970", "971", "972", "974", "975", "976", "980", "986", "988", "900"])
      expect(parsePhone(`${prefix}1234567`)).toBe(`+977${prefix}1234567`)
    expect(parsePhone("9771234567")).toBe("+9779771234567")
  })

  it.each(["", "984123456", "98412345678", "9141234567", "+91 9841234567", "984123456x", "01-4567890", "97712345678"])(
    "rejects %j", (text) => expect(parsePhone(text)).toBeNull())

  it("reads landlines only when asked", () => {
    for (const text of ["01-4567890", "+977 1-4567890", "97714567890", "14567890"])
      expect(parsePhone(text, { landline: true })).toBe("+97714567890")
    expect(parsePhone("061-523456", { landline: true })).toBe("+97761523456")
    // Two digits short of a mobile number is not a landline.
    expect(parsePhone("98412345", { landline: true })).toBeNull()
  })
})

it("formats phone numbers", () => {
  expect(formatPhone("+9779841234567")).toBe("984-1234567")
  expect(formatPhone("+9779841234567", { international: true, locale: "ne" })).toBe("+९७७ ९८४-१२३४५६७")
  expect(formatPhone("+97714567890")).toBe("01-4567890")
  expect(formatPhone("+97761523456")).toBe("061-523456")
  expect([undefined, "", "9841234567", "+919841234567"].map((phone) => formatPhone(phone))).toEqual(["", "", "", ""])
  expect(["+9779841234567", "+97714567890"].map(isMobilePhone)).toEqual([true, false])
})

describe("NepaliPhoneInput", () => {
  const input = () => screen.getByRole<HTMLInputElement>("textbox")
  const type = (value: string) => fireEvent.change(input(), { target: { value } })

  it("gives a value once the number is complete, and tidies it on blur", () => {
    const onValueChange = jest.fn()
    render(<NepaliPhoneInput onValueChange={onValueChange} />)
    type("984 123")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input()).not.toHaveAttribute("aria-invalid", "true")
    type("+977 984 1234567")
    expect(onValueChange.mock.calls).toEqual([["+9779841234567"]])
    expect(input()).toHaveValue("+977 984 1234567")
    fireEvent.blur(input())
    expect(input()).toHaveValue("984-1234567")
    type("984-123456")
    expect(onValueChange).toHaveBeenLastCalledWith(undefined)
  })

  it("marks unreadable text invalid on blur, and an empty field valid", () => {
    render(<NepaliPhoneInput />)
    type("12345")
    expect(input()).toBeValid()
    fireEvent.blur(input())
    expect(input()).toHaveValue("12345")
    expect(input()).toBeInvalid()
    expect(input().validationMessage).toBe("Enter a valid Nepali mobile number.")
    type("")
    fireEvent.blur(input())
    expect(input()).toBeValid()
  })

  it("follows a controlled value", () => {
    function Form() {
      const [phone, setPhone] = useState<string | undefined>("+9779841234567")
      return (
        <>
          <NepaliPhoneInput locale="ne" value={phone} onValueChange={setPhone} />
          <button onClick={() => setPhone(undefined)}>Reset</button>
          <button onClick={() => setPhone("+9779801111111")}>Set</button>
        </>
      )
    }
    render(<Form />)
    expect(input()).toHaveValue("९८४-१२३४५६७")
    fireEvent.click(screen.getByText("Reset"))
    expect(input()).toHaveValue("")
    type("12")
    fireEvent.blur(input())
    fireEvent.click(screen.getByText("Set"))
    expect(input()).toHaveValue("९८०-१११११११")
    expect(input()).toBeValid()
  })

  it("writes Nepali digits while typing, and keeps the caret", () => {
    const onValueChange = jest.fn()
    render(<NepaliPhoneInput locale="ne" onValueChange={onValueChange} />)
    type("98")
    expect(input()).toHaveValue("९८")
    const field = input() as HTMLInputElement
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    setter.call(field, "९48")
    field.setSelectionRange(2, 2)
    fireEvent(field, new InputEvent("input", { bubbles: true }))
    expect(field).toHaveValue("९४८")
    expect(field.selectionStart).toBe(2)
    type("9841234567")
    expect(onValueChange).toHaveBeenLastCalledWith("+9779841234567")
  })

  it("submits the value, and blocks Enter on unreadable text", () => {
    const { container } = render(<form><NepaliPhoneInput name="phone" landline required /></form>)
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    type("01-456")
    fireEvent.keyDown(input(), { key: "Enter" })
    expect(form.checkValidity()).toBe(false)
    type("01-4567890")
    expect(form.checkValidity()).toBe(true)
    expect(Object.fromEntries(new FormData(form))).toEqual({ phone: "+97714567890" })
    fireEvent.blur(input())
    expect(input()).toHaveValue("1-4567890")
  })
})
