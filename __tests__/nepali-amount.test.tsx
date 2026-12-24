import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import { MAX_AMOUNT, amountInWords, formatAmount, parseAmount } from "@/registry/nepali/lib/nepali-amount"
import { NepaliAmountInput } from "@/registry/nepali/ui/nepali-amount-input"

describe("formatAmount", () => {
  it.each([
    [0, "0"], [999, "999"], [1000, "1,000"], [123456, "1,23,456"], [12345678.5, "1,23,45,678.50"],
    [-2500, "-2,500"], [-0.001, "0"], [MAX_AMOUNT, "99,99,99,99,99,999.99"],
    [undefined, ""], [null, ""], [NaN, ""], [Infinity, ""], [MAX_AMOUNT * 2, ""],
  ])("%s", (value, text) => expect(formatAmount(value)).toBe(text))
  it("uses Nepali digits", () => expect(formatAmount(1234567.05, "ne")).toBe("१२,३४,५६७.०५"))
})

describe("parseAmount", () => {
  it.each([
    ["1,23,456.50", 123456.5], ["Rs. 1,234/-", 1234], ["रु. १,२३४", 1234], ["NPR 500", 500], ["007", 7], [".5", 0.5], [".", 0], ["0", 0],
  ])("accepts %j", (text, value) => expect(parseAmount(text)).toBe(value))
  it.each(["", "-500", "1e5", "12.345", "1.2.3", "12 lakh", "10000000000000"])("rejects %j", (text) =>
    expect(parseAmount(text)).toBeNull())
  it("reads back what formatAmount writes", () => {
    for (const value of [1, 99.99, 100000, 98765432.1, MAX_AMOUNT])
      for (const locale of ["en", "ne"] as const) expect(parseAmount(formatAmount(value, locale))).toBe(value)
  })
})

describe("amountInWords", () => {
  it.each([
    [0, "Zero rupees only", "शून्य रुपैयाँ मात्र"],
    [1, "One rupee only", "एक रुपैयाँ मात्र"],
    [0.05, "Five paisa only", "पाँच पैसा मात्र"],
    [100000, "One lakh rupees only", "एक लाख रुपैयाँ मात्र"],
    [123456.5, "One lakh twenty-three thousand four hundred fifty-six rupees and fifty paisa only",
      "एक लाख तेइस हजार चार सय छपन्न रुपैयाँ पचास पैसा मात्र"],
    [MAX_AMOUNT, "Ninety-nine kharab ninety-nine arab ninety-nine crore ninety-nine lakh ninety-nine thousand nine hundred ninety-nine rupees and ninety-nine paisa only",
      "उनान्सय खर्ब उनान्सय अर्ब उनान्सय करोड उनान्सय लाख उनान्सय हजार नौ सय उनान्सय रुपैयाँ उनान्सय पैसा मात्र"],
  ])("%s", (value, en, ne) => {
    expect(amountInWords(value)).toBe(en)
    expect(amountInWords(value, "ne")).toBe(ne)
  })
  it("has a different word for every number up to 99", () => {
    for (const locale of ["en", "ne"] as const) {
      const words = Array.from({ length: 100 }, (_, n) => amountInWords(n, locale))
      expect(new Set(words).size).toBe(100)
      expect(words.join()).not.toMatch(/undefined|- /)
    }
  })
  it("returns nothing for amounts it can't write", () =>
    expect([undefined, -1, NaN, Infinity].map((value) => amountInWords(value))).toEqual(["", "", "", ""]))
})

describe("NepaliAmountInput", () => {
  const input = () => screen.getByRole<HTMLInputElement>("textbox")
  /** Types text at the caret, like a key press or a paste. */
  const insert = (text: string, at = input().value.length, remove = 0) => {
    const { value } = input()
    const next = value.slice(0, at - remove) + text + value.slice(at)
    fireEvent.change(input(), { target: { value: next, selectionStart: at - remove + text.length, selectionEnd: at - remove + text.length } })
  }

  it("groups digits while typing, and keeps unfinished decimals until blur", () => {
    const onValueChange = jest.fn()
    render(<NepaliAmountInput onValueChange={onValueChange} />)
    for (const key of "123456.5") insert(key)
    expect(input()).toHaveValue("1,23,456.5")
    expect(onValueChange).toHaveBeenLastCalledWith(123456.5)
    fireEvent.blur(input())
    expect(input()).toHaveValue("1,23,456.50")
  })

  it("keeps the caret by the same digit", () => {
    render(<NepaliAmountInput defaultValue={12345} />)
    insert("9", 1) // 1|2,345
    expect(input()).toHaveValue("1,92,345")
    expect(input().selectionStart).toBe(3)
    insert("", 3, 1)
    expect(input()).toHaveValue("12,345")
    expect(input().selectionStart).toBe(1)
  })

  it("ignores anything that is not an amount", () => {
    const onValueChange = jest.fn()
    render(<NepaliAmountInput defaultValue={1234} paisa={false} onValueChange={onValueChange} />)
    for (const text of ["x", "-", "."]) insert(text, 2)
    expect(input()).toHaveValue("1,234")
    expect(input().selectionStart).toBe(2)
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it.each(["Rs. 1234", "रु. १२३४", "NPR 1234"])("reads %j typed key by key", (text) => {
    render(<NepaliAmountInput />)
    for (const key of text) insert(key)
    expect(input()).toHaveValue("1,234")
  })

  it("still takes an amount that starts with a period", () => {
    render(<NepaliAmountInput />)
    for (const key of ".5") insert(key)
    expect(input()).toHaveValue("0.5")
  })

  it("works in Nepali, with words", () => {
    render(<NepaliAmountInput locale="ne" words />)
    for (const key of "१५0000") insert(key)
    expect(input()).toHaveValue("१,५०,०००")
    expect(input()).toHaveAccessibleDescription("एक लाख पचास हजार रुपैयाँ मात्र")
  })

  it("follows a controlled value, and clears", () => {
    function Form() {
      const [value, setValue] = useState<number | undefined>(500)
      return (
        <>
          <NepaliAmountInput value={value} onValueChange={setValue} />
          <button onClick={() => setValue(75000)}>Set</button>
          <output>{String(value)}</output>
        </>
      )
    }
    render(<Form />)
    fireEvent.change(input(), { target: { value: "" } })
    expect(screen.getByRole("status")).toHaveTextContent("undefined")
    insert("9")
    fireEvent.click(screen.getByRole("button"))
    expect(input()).toHaveValue("75,000")
  })

  it("submits a plain number", () => {
    const { container } = render(<form><NepaliAmountInput name="price" locale="ne" required /></form>)
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    insert("१२३४५६.५")
    expect(form.checkValidity()).toBe(true)
    expect(Object.fromEntries(new FormData(form))).toEqual({ price: "123456.5" })
  })
})
