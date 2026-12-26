import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"

import { SelfFillingForm } from "@/components/home/self-filling-form"
import { Search } from "@/components/site/search"
import { setLanguage } from "@/lib/language"

const push = jest.fn()
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }))

let reduced = false
beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  })) as never
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.scrollTo = () => {}
})
beforeEach(() => {
  reduced = false
  push.mockClear()
})

describe("search", () => {
  const open = async () => {
    render(<Search />)
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true })
    const field = await screen.findByRole("combobox")
    await act(async () => {}) // the search itself is loaded on demand
    return field
  }
  const chosen = () =>
    screen.getAllByRole("option").find((o) => o.getAttribute("aria-selected") === "true")!

  test("opens with Ctrl K, and the arrows and Enter open a page", async () => {
    const field = await open()
    fireEvent.change(field, { target: { value: "ठेगाना" } })
    expect(chosen()).toHaveTextContent("Address Picker")
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(chosen()).toHaveTextContent("Map Picker")
    expect(field).toHaveAttribute("aria-activedescendant", chosen().id)
    fireEvent.keyDown(field, { key: "Enter" })
    expect(push).toHaveBeenCalledWith("/docs/components/map-picker")
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  test("Enter does nothing while a word is being composed", async () => {
    const field = await open()
    fireEvent.keyDown(field, { key: "Enter", isComposing: true })
    expect(push).not.toHaveBeenCalled()
  })

  test("says so when nothing is found", async () => {
    const field = await open()
    fireEvent.change(field, { target: { value: "zzqx" } })
    const dialog = within(screen.getByRole("dialog"))
    expect(dialog.getByText("Nothing matches “zzqx”.")).toBeVisible()
    expect(dialog.getByRole("status")).toHaveTextContent("0 results")
    expect(field).toHaveAttribute("aria-expanded", "false")
  })
})

describe("the form on the home page", () => {
  /** Tells the form whether it can be seen. */
  let see: (isIntersecting: boolean) => void
  // The form loads its calendar on demand, which fake timers do not wait for.
  beforeAll(() => import("@/components/home/form-calendar"), 30000)
  beforeEach(() => {
    document.documentElement.dataset.language = "ne"
    jest.useFakeTimers()
    window.IntersectionObserver = class {
      constructor(callback: (entries: object[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }])
      }
      observe() {}
      disconnect() {}
    } as never
  })
  afterEach(() => {
    cleanup()
    jest.useRealTimers()
    delete document.documentElement.dataset.language
  })
  const wait = (ms: number) =>
    act(async () => {
      await jest.advanceTimersByTimeAsync(ms)
    })
  const name = () => screen.getByLabelText("पूरा नाम") as HTMLInputElement
  const button = (label: string) => screen.queryByRole("button", { name: label })
  const show = async () => {
    render(<SelfFillingForm />)
    await wait(100) // the calendar is loaded on demand
    act(() => see(true))
  }

  test("is filled in through its own fields, and sent", async () => {
    await show()
    expect(name()).toHaveValue("Sita Shrestha")
    await wait(1800)
    expect(name().value.length).toBeLessThan(6)
    expect(button("Stop")).toBeVisible()
    await wait(20000)
    expect(name()).toHaveValue("Sita Shrestha")
    expect(screen.getByLabelText("नेपालीमा")).toHaveValue("सीता श्रेष्ठ")
    expect(document.querySelectorAll("[data-selected] button")).toHaveLength(1)
    expect(screen.getByLabelText("पालिका")).toHaveDisplayValue(
      "पोखरा महानगरपालिका"
    )
    expect(screen.getByLabelText("वडा")).toHaveDisplayValue("६")
    expect(screen.getByLabelText("बचत रकम")).toHaveValue("१,५०,०००")
    expect(button("पठाइयो")).toBeVisible()
    expect(button("Play Again")).toBeVisible()
  }, 30000) // every key is typed, which a busy computer takes its time for

  test("is in English when that is chosen", async () => {
    delete document.documentElement.dataset.language
    await show()
    expect(screen.getByLabelText("Full name")).toHaveValue("Sita Shrestha")
    expect(screen.getByLabelText("Ward")).toHaveDisplayValue("6")
    expect(screen.getByLabelText("Savings")).toHaveValue("1,50,000")
    act(() => setLanguage("ne"))
    await wait(0)
    expect(screen.getByLabelText("बचत रकम")).toHaveValue("१,५०,०००")
  })

  test("waits until it can be seen", async () => {
    render(<SelfFillingForm />)
    await wait(5000)
    expect(button("Stop")).toBeNull()
  })

  test("gives way to whoever touches it, filled in and with no list open", async () => {
    await show()
    await wait(6500) // in the middle of the address
    expect(name().closest("[inert]")).not.toBeNull()
    fireEvent.pointerDown(name())
    await wait(0)
    expect(name().closest("[inert]")).toBeNull()
    expect(screen.getByLabelText("वडा")).toHaveDisplayValue("६")
    expect(screen.getByLabelText("ठाउँ खोज्नुहोस्")).toHaveValue("")
    expect(screen.queryByRole("listbox")).toBeNull()
    fireEvent.change(name(), { target: { value: "Ram" } })
    await wait(20000)
    expect(name()).toHaveValue("Ram")
  })

  test("is left alone if it is used before it starts", async () => {
    await show()
    fireEvent.focus(name())
    await wait(5000)
    expect(button("Stop")).toBeNull()
  })

  test("only plays when asked with reduced motion", async () => {
    reduced = true
    render(<SelfFillingForm />)
    await wait(5000)
    expect(name()).toHaveValue("Sita Shrestha")
    fireEvent.click(button("Play Again")!)
    await wait(1000)
    expect(button("Stop")).toBeVisible()
    expect(name()).not.toHaveValue("Sita Shrestha")
  })
})
