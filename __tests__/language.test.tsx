import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"

import { LanguagePicker } from "@/components/site/language-picker"
import { codeIn } from "@/lib/example-code"
import { LANGUAGE_KEY, LANGUAGE_SCRIPT } from "@/lib/language-script"
import { SAMPLES } from "@/lib/samples"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

const root = document.documentElement

afterEach(() => {
  cleanup()
  localStorage.clear()
  delete root.dataset.language
})

test("the picker changes the components and is remembered on the next page", async () => {
  render(<LanguagePicker />)
  await act(async () => {
    fireEvent.click(screen.getByRole("radio", { name: "NP, Nepali" }))
  })
  expect(root.dataset.language).toBe("ne")
  expect(screen.getByRole("radio", { name: "NP, Nepali" })).toBeChecked()
  expect(localStorage.getItem(LANGUAGE_KEY)).toBe("ne")
  cleanup()
  delete root.dataset.language
  new Function(LANGUAGE_SCRIPT)()
  expect(root.dataset.language).toBe("ne")
})

test("every Nepali word stands for one English word", () => {
  const words = Object.values(SAMPLES)
  expect(words.filter((word, i) => words.indexOf(word) !== i)).toEqual([])
})

test("example code is written for the chosen language, and back", () => {
  const code = `<NepaliNameInput
  onValueChange={(name) => save(name)}
  labels={{ en: "Father’s name in English" }}
/>
<NepaliAvatar name="राम" />
<NepaliTime />`
  const nepali = codeIn(code, "ne")
  expect(nepali).toBe(`<NepaliNameInput
  locale="ne"
  onValueChange={(name) => save(name)}
  labels={{ en: "बुबाको नाम (अङ्ग्रेजीमा)" }}
/>
<NepaliAvatar name="राम" />
<NepaliTime locale="ne" />`)
  expect(codeIn(nepali, "en")).toBe(code)
})

// Here, as in this file nobody has typed a word yet.
test("a Nepali field tells how to type, until a word was written", () => {
  render(
    <>
      <NepaliTextInput aria-label="First" />
      <NepaliTextInput aria-label="Second" />
      <NepaliTextInput aria-label="Without" hint={false} />
    </>
  )
  const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name)
  const hint = "Type “namaste” to write नमस्ते"
  act(() => field("Without").focus())
  expect(screen.queryByText(hint)).toBeNull()
  act(() => field("First").focus())
  expect(field("First")).toHaveAccessibleDescription(hint)
  for (const value of ["naam", "naam "]) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    act(() => {
      setter.call(field("First"), value)
      field("First").dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }))
    })
  }
  expect(field("First")).toHaveValue("नाम ")
  act(() => field("Second").focus())
  expect(screen.queryByText(hint)).toBeNull()
})
