import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { createSearchIndex, searchIndex, searchNepali } from "@/registry/nepali/lib/nepali-search"
import { WORDS } from "@/registry/nepali/lib/nepali-words"
import { NepaliSearch } from "@/registry/nepali/ui/nepali-search"

const list = (...labels: string[]) => labels.map((label) => ({ value: label, label }))
const PEOPLE = list(
  "सीता श्रेष्ठ", "राम बहादुर थापा", "हरि प्रसाद शर्मा", "दीपक लिम्बू", "पूजा पौडेल", "Gita Shrestha",
  "कृष्ण खतिवडा", "काठमाडौं", "ज्ञानेन्द्र शाह", "फूलमाया तामाङ", "विष्णु क्षेत्री", "अङ्कित गिरी"
)
const find = (query: string) => searchNepali(PEOPLE, query).map(({ label }) => label)

describe("searchNepali", () => {
  it.each([
    ["sita", "सीता श्रेष्ठ"], ["seeta", "सीता श्रेष्ठ"], ["sita shr", "सीता श्रेष्ठ"], ["shrestha sita", "सीता श्रेष्ठ"],
    ["सिता", "सीता श्रेष्ठ"], ["स्रेस्ठ", "सीता श्रेष्ठ"], ["गीता", "Gita Shrestha"], ["GITA", "Gita Shrestha"],
    ["ram", "राम बहादुर थापा"], ["deepak", "दीपक लिम्बू"], ["dipak", "दीपक लिम्बू"], ["limbu", "दीपक लिम्बू"],
    ["pooja", "पूजा पौडेल"], ["poudel", "पूजा पौडेल"], ["paudel", "पूजा पौडेल"], ["krishna", "कृष्ण खतिवडा"],
    ["khatiwada", "कृष्ण खतिवडा"], ["khatiwda", "कृष्ण खतिवडा"], ["kathmandu", "काठमाडौं"], ["gyanendra", "ज्ञानेन्द्र शाह"],
    ["phul", "फूलमाया तामाङ"], ["maya", "फूलमाया तामाङ"], ["tamang", "फूलमाया तामाङ"], ["chhetri", "विष्णु क्षेत्री"],
    ["vishnu", "विष्णु क्षेत्री"], ["अंकित", "अङ्कित गिरी"], ["ankit", "अङ्कित गिरी"],
  ])("finds %s first", (query, label) => expect(find(query)[0]).toBe(label))

  it("never loses a name on the way to typing it", () => {
    for (const [name, label] of [
      ["deepak", "दीपक लिम्बू"], ["limbu", "दीपक लिम्बू"], ["pooja", "पूजा पौडेल"], ["poudel", "पूजा पौडेल"],
      ["phoolmaya", "फूलमाया तामाङ"], ["tamang", "फूलमाया तामाङ"], ["shrestha", "सीता श्रेष्ठ"], ["kathmandu", "काठमाडौं"],
      ["श्रेष्ठ", "सीता श्रेष्ठ"], ["अङ्कित", "अङ्कित गिरी"], ["अंकित", "अङ्कित गिरी"], ["chhetri", "विष्णु क्षेत्री"],
    ]) {
      for (let i = 1; i <= name.length; i++) {
        expect([name.slice(0, i), find(name.slice(0, i))]).toEqual([name.slice(0, i), expect.arrayContaining([label])])
      }
    }
  })

  it("finds both scripts, and nothing that doesn't match", () => {
    expect(find("shrestha").sort()).toEqual(["Gita Shrestha", "सीता श्रेष्ठ"])
    expect(find("श्रेष्ठ").sort()).toEqual(["Gita Shrestha", "सीता श्रेष्ठ"])
    expect(find("sita thapa")).toEqual([])
    expect(find("xyz")).toEqual([])
    expect(find("...")).toEqual([])
    expect(find("  ")).toHaveLength(PEOPLE.length)
  })

  it("searches descriptions and keywords, after labels", () => {
    const options = [
      { value: "1", label: "चामल", description: "५ के.जी.", keywords: ["rice"] },
      { value: "2", label: "Rice cooker" },
    ]
    expect(searchNepali(options, "rice").map((o) => o.value)).toEqual(["2", "1"])
    expect(searchNepali(options, "5").map((o) => o.value)).toEqual(["1"])
    expect(searchNepali(options, "५ chamal").map((o) => o.value)).toEqual(["1"])
  })

  it("finds every known word by its listed spellings", () => {
    const entries = WORDS.trim().split(/\s+/).filter((entry) => entry.includes(":"))
    const index = createSearchIndex(list(...entries.map((entry) => entry.split(":")[0])))
    for (const entry of entries) {
      const [word, spellings] = entry.split(":")
      for (const roman of spellings.split(",")) {
        expect([roman, searchIndex(index, roman).map((o) => o.label)]).toEqual([roman, expect.arrayContaining([word])])
      }
    }
  })

  it("is quick with a long list", () => {
    const names = Array.from({ length: 5000 }, (_, i) => ({ value: String(i), label: `${PEOPLE[i % 12].label} ${i}` }))
    let start = performance.now()
    const index = createSearchIndex(names)
    const built = performance.now() - start
    start = performance.now()
    searchIndex(index, "shresthaa")
    searchIndex(index, "zzzzzz")
    const searched = performance.now() - start
    console.info(`index ${built.toFixed()} ms, two searches ${searched.toFixed()} ms`)
    expect(built).toBeLessThan(1500)
    expect(searched).toBeLessThan(500)
  })
})

describe("NepaliSearch", () => {
  const field = () => screen.getByRole<HTMLInputElement>("combobox")
  const type = (value: string) => fireEvent.change(field(), { target: { value } })
  const press = (key: string) => fireEvent.keyDown(field(), { key })
  const shown = () => screen.queryAllByRole("option").map((option) => option.textContent)
  const STUDENTS = [
    { value: "s1", label: "सीता श्रेष्ठ", description: "कक्षा ५" },
    { value: "s2", label: "राम थापा", description: "कक्षा ६" },
    { value: "s3", label: "गीता श्रेष्ठ", disabled: true },
    { value: "s4", label: "हरि श्रेष्ठ" },
  ]

  it("finds a Nepali name by its English spelling, and gives its value", () => {
    const onValueChange = jest.fn()
    render(<NepaliSearch options={STUDENTS} onValueChange={onValueChange} />)
    type("shrestha")
    expect(shown()).toEqual(["सीता श्रेष्ठकक्षा ५", "गीता श्रेष्ठ", "हरि श्रेष्ठ"])
    press("ArrowDown") // over the disabled one
    expect(press("Enter")).toBe(false)
    expect(onValueChange.mock.calls).toEqual([["s4"]])
    expect(field()).toHaveValue("हरि श्रेष्ठ")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(press("Enter")).toBe(true) // now it may submit
  })

  it("shows everything on click, marks the choice, and takes a click", () => {
    const onValueChange = jest.fn()
    render(<NepaliSearch options={STUDENTS} defaultValue="s2" onValueChange={onValueChange} />)
    fireEvent.click(field())
    expect(shown()).toHaveLength(4)
    expect(screen.getAllByRole("option")[1]).toHaveAttribute("aria-selected", "true")
    fireEvent.click(screen.getAllByRole("option")[2])
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getAllByRole("option")[0])
    expect(onValueChange).toHaveBeenCalledWith("s1")
  })

  it("goes back to the choice if a search is left, and forgets it when emptied", () => {
    const onValueChange = jest.fn()
    render(<NepaliSearch options={STUDENTS} defaultValue="s2" onValueChange={onValueChange} />)
    type("sit")
    fireEvent.blur(field())
    expect(field()).toHaveValue("राम थापा")
    type("xyz")
    expect(screen.getByText(/Nothing found/)).toBeInTheDocument()
    press("Escape")
    expect(field()).toHaveValue("राम थापा")
    expect(onValueChange).not.toHaveBeenCalled()
    type("")
    fireEvent.blur(field())
    expect(field()).toHaveValue("")
    expect(onValueChange.mock.calls).toEqual([[undefined]])
  })

  it("takes a label typed in full, and clears with its button", () => {
    render(<form data-testid="form"><NepaliSearch name="student" options={STUDENTS} /></form>)
    const sent = () => new FormData(screen.getByTestId<HTMLFormElement>("form")).get("student")
    type("राम थापा")
    fireEvent.blur(field())
    expect(sent()).toBe("s2")
    fireEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(sent()).toBe("")
  })

  it("follows a controlled value, null and a form reset", async () => {
    function Form() {
      const [value, setValue] = useState<string | null>("s1")
      return (
        <>
          <NepaliSearch options={STUDENTS} value={value} onValueChange={(next) => setValue(next ?? null)} />
          <button onClick={() => setValue(null)}>empty</button>
        </>
      )
    }
    const { unmount } = render(<Form />)
    expect(field()).toHaveValue("सीता श्रेष्ठ")
    fireEvent.click(screen.getByText("empty"))
    expect(field()).toHaveValue("")
    unmount()

    const { container } = render(<form><NepaliSearch options={STUDENTS} defaultValue="s1" /></form>)
    type("ram")
    press("Enter")
    expect(field()).toHaveValue("राम थापा")
    await act(async () => {
      container.querySelector("form")!.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(field()).toHaveValue("सीता श्रेष्ठ")
  })

  it("takes plain strings, and limits how many it shows", () => {
    render(<NepaliSearch options={["झापा", "मोरङ", "इलाम"]} limit={2} locale="ne" />)
    press("ArrowDown")
    expect(shown()).toEqual(["झापा", "मोरङ"])
    expect(screen.getByText(/अझै १ छन्/)).toBeInTheDocument()
    type("ilam")
    expect(shown()).toEqual(["इलाम"])
  })
})
