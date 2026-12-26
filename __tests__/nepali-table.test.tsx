import { fireEvent, render, screen, within } from "@testing-library/react"

import { compareNepali, sortNepali } from "@/registry/nepali/lib/nepali-sort"
import { NepaliDataTable, type NepaliColumn } from "@/registry/nepali/ui/nepali-data-table"

describe("sortNepali", () => {
  const sorted = (text: string) => {
    const words = text.split(" ")
    // From both ends, so that nothing is right by being left alone.
    expect(sortNepali([...words].reverse())).toEqual(words)
    expect(sortNepali(words)).toEqual(words)
  }
  it("follows the alphabet, अ to ज्ञ", () =>
    sorted("अ आ इ ई उ ऊ ऋ ए ऐ ओ औ क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प फ ब भ म य र ल व श ष स ह क्ष त्र ज्ञ"))
  it("puts signs after the bare letter, and joined letters last", () => sorted("कमल का काम कि की कु कू कृ के कै को कौ क्रम"))
  it("sorts names", () => sorted("अनिता कमला गीता राम रीता श्याम श्रेष्ठ सीता हरि क्षेत्री त्रिपाठी ज्ञवाली"))
  it("compares numbers as numbers, in either script", () => {
    expect(sortNepali(["कक्षा १०", "कक्षा २", "कक्षा 9"])).toEqual(["कक्षा २", "कक्षा 9", "कक्षा १०"])
  })
  it("ignores ँ and ं unless all else is the same, and case", () => {
    expect(sortNepali(["गाउँ", "गाउमा", "गाउ"])).toEqual(["गाउ", "गाउँ", "गाउमा"])
    expect(sortNepali(["ram", "Sita", "Anita", "राम"])).toEqual(["Anita", "ram", "Sita", "राम"])
  })
  it("is a consistent order", () => {
    const words = ["", "क", "क १", "1", "१", "क्ष", "a", "A", "कं", "क़", "ज्ञ", "त्र"]
    for (const a of words) {
      expect(compareNepali(a, a)).toBe(0)
      for (const b of words) {
        expect(Math.sign(compareNepali(a, b)) + Math.sign(compareNepali(b, a))).toBe(0)
        for (const c of words) if (compareNepali(a, b) < 0 && compareNepali(b, c) < 0) expect(compareNepali(a, c)).toBeLessThan(0)
      }
    }
  })
})

describe("NepaliDataTable", () => {
  interface Fee { id: number; name: string; due: string | null; amount: number | null }
  const ROWS: Fee[] = [
    { id: 1, name: "सीता श्रेष्ठ", due: "2026-12-14", amount: 12500.1 },
    { id: 2, name: "ज्ञानु राई", due: "2026-04-14", amount: 1234567.2 },
    { id: 3, name: "कमल थापा", due: null, amount: null },
    { id: 4, name: "Anita Shrestha", due: "2027-01-14", amount: 500 },
  ]
  const COLUMNS: NepaliColumn<Fee>[] = [
    { key: "name", header: "Name" }, { key: "due", header: "Due", type: "date" }, { key: "amount", header: "Amount", type: "amount", total: true },
    { key: "edit", header: "Edit", sortable: false, cell: ({ id }) => <button>Edit {id}</button> },
  ]
  const table = (props = {}) => render(<NepaliDataTable caption="Fees" columns={COLUMNS} rows={ROWS} {...props} />)
  const ids = () => screen.queryAllByRole("button", { name: /^Edit/ }).map((button) => button.textContent!.slice(5)).join("")
  const sort = (name: string) => fireEvent.click(screen.getByRole("button", { name }))
  const search = (value: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value } })

  it("shows BS dates, lakh and a total", () => {
    table({ locale: "ne" })
    expect(screen.getByText("२०८३ मङ्सिर २८")).toBeInTheDocument()
    expect(screen.getByText("१२,३४,५६७.२०")).toBeInTheDocument()
    expect(screen.getByRole("row", { name: /जम्मा/ })).toHaveTextContent("१२,४७,५६७.३०")
  })

  it("sorts each kind of column up, down and not at all", () => {
    table()
    expect(ids()).toBe("1234")
    sort("Name")
    expect(ids()).toBe("4312")
    expect(screen.getByRole("columnheader", { name: "Name" })).toHaveAttribute("aria-sort", "ascending")
    sort("Name")
    expect(ids()).toBe("2134")
    sort("Name")
    expect(ids()).toBe("1234")
    sort("Due")
    expect(ids()).toBe("2143") // empty cells last
    sort("Due")
    expect(ids()).toBe("4123")
    sort("Amount")
    expect(ids()).toBe("4123")
    expect(within(screen.getByRole("columnheader", { name: "Edit" })).queryByRole("button")).toBeNull()
  })

  it("finds rows by name, date or amount, in either script", () => {
    table({ search: true })
    search("shrestha")
    expect([...ids()].sort().join("")).toBe("14")
    expect(screen.getByRole("status")).toHaveTextContent("1–2 of 2")
    expect(screen.getByRole("row", { name: /Total/ })).toHaveTextContent("13,000.10")
    sort("Name")
    expect(ids()).toBe("41")
    search("gyanu")
    expect(ids()).toBe("2")
    search("mangsir")
    expect(ids()).toBe("1")
    search("मङ्सिर")
    expect(ids()).toBe("1")
    search("१२३४५६७")
    expect(ids()).toBe("2")
    search("zzz")
    expect(ids()).toBe("")
    expect(screen.getByText(/Nothing found/)).toBeInTheDocument()
  })

  it("turns pages, and starts over when sorted or searched", () => {
    const { rerender } = table({ pageSize: 3, search: true })
    expect(ids()).toBe("123")
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled()
    fireEvent.click(screen.getByRole("button", { name: "Next page" }))
    expect(ids()).toBe("4")
    expect(screen.getByRole("status")).toHaveTextContent("4–4 of 4")
    expect(screen.getByRole("row", { name: /Total/ })).toHaveTextContent("12,47,567.30")
    rerender(<NepaliDataTable caption="Fees" columns={COLUMNS} rows={ROWS.slice(0, 2)} pageSize={3} search />)
    expect(ids()).toBe("12") // the second page is gone
    rerender(<NepaliDataTable caption="Fees" columns={COLUMNS} rows={ROWS} pageSize={3} search />)
    sort("Name")
    expect(ids()).toBe("431")
  })

  it("says so when there are no rows", () => {
    table({ rows: [], pageSize: 5, search: true, emptyText: "No fees yet." })
    expect(screen.getByText("No fees yet.")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull()
  })
})
