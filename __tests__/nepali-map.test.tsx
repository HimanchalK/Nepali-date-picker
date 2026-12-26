import { act, fireEvent, render, screen } from "@testing-library/react"

import { DISTRICTS, PROVINCES } from "@/registry/nepali/lib/nepali-address"
import { DISTRICT_SHAPES, MAP_HEIGHT, MAP_WIDTH, PROVINCE_SHAPES } from "@/registry/nepali/lib/nepali-map-data"
import { NepaliMapPicker } from "@/registry/nepali/ui/nepali-map-picker"

const place = (name: string) => screen.getByRole("radio", { name })
const names = () => screen.getAllByRole("radio").map((shape) => shape.getAttribute("aria-label"))
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key })
const focused = () => document.activeElement!.getAttribute("aria-label")

describe("map data", () => {
  it("has every province and district once, inside the picture", () => {
    expect(PROVINCE_SHAPES.map(([id]) => id)).toEqual(PROVINCES.map(({ id }) => id))
    expect(DISTRICT_SHAPES.map(([id]) => id).sort((a, b) => a - b)).toEqual(DISTRICTS.map(({ id }) => id).sort((a, b) => a - b))
    for (const [, x, y, , path] of [...PROVINCE_SHAPES, ...DISTRICT_SHAPES]) {
      expect(path).toMatch(/^(M\d+ \d+l[-\d ]+z)+$/)
      expect(x > 0 && x < MAP_WIDTH && y > 0 && y < MAP_HEIGHT).toBe(true)
    }
  })
  it("has Limpiyadhura: Darchula is the northernmost point of the country", () => {
    const top = (path: string) => {
      const [, y, ...steps] = path.split("z")[0].match(/-?\d+/g)!.map(Number)
      let [at, least] = [y, y]
      for (let i = 1; i < steps.length; i += 2) least = Math.min(least, (at += steps[i]))
      return least
    }
    const darchula = DISTRICTS.find(({ name }) => name.en === "Darchula")!.id
    expect(top(DISTRICT_SHAPES.find(([id]) => id === darchula)![4])).toBe(0)
  })
})

describe("NepaliMapPicker", () => {
  it("goes from a province to its districts, and back", () => {
    const onValueChange = jest.fn()
    render(<NepaliMapPicker onValueChange={onValueChange} />)
    expect(names()).toHaveLength(7)
    fireEvent.click(place("Koshi"))
    expect(onValueChange).toHaveBeenLastCalledWith({ province: 1 })
    expect(names()).toHaveLength(14)
    fireEvent.click(place("Jhapa"))
    expect(onValueChange).toHaveBeenLastCalledWith({ province: 1, district: 4 })
    expect(place("Jhapa")).toBeChecked()
    expect(screen.getByText("Jhapa, Koshi")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "All of Nepal" }))
    expect(place("Koshi")).toBeChecked()
    fireEvent.click(place("Koshi")) // keeps the district
    expect(place("Jhapa")).toBeChecked()
    expect(onValueChange).toHaveBeenCalledTimes(2)
    fireEvent.click(screen.getByRole("button", { name: "Clear" }))
    expect(onValueChange).toHaveBeenLastCalledWith({})
    expect(names()).toHaveLength(7)
  })

  it("only asks for a province if that is enough", () => {
    const onValueChange = jest.fn()
    render(<NepaliMapPicker smallest="province" locale="ne" onValueChange={onValueChange} />)
    fireEvent.click(place("गण्डकी"))
    expect(onValueChange).toHaveBeenCalledWith({ province: 4 })
    expect(names()).toHaveLength(7)
  })

  it("works with the keyboard alone", () => {
    const onValueChange = jest.fn()
    render(<NepaliMapPicker onValueChange={onValueChange} />)
    expect(screen.getAllByRole("radio").filter((shape) => shape.tabIndex === 0)).toHaveLength(1)
    act(() => place("Sudurpashchim").focus())
    press("End")
    expect(focused()).toBe("Koshi")
    press("ArrowLeft")
    expect(["Bagmati", "Madhesh"]).toContain(focused())
    press("k")
    press("k")
    press("Home")
    expect(focused()).toBe("Sudurpashchim")
    press("End")
    press("Enter")
    expect(names()).toContain(focused()) // moved to a district
    press("j")
    expect(focused()).toBe("Jhapa")
    press(" ")
    expect(onValueChange).toHaveBeenLastCalledWith({ province: 1, district: 4 })
    press("Escape")
    expect(focused()).toBe("Koshi")
  })

  it("reaches every place with the arrows", () => {
    render(<NepaliMapPicker />)
    const reach = () => {
      const seen = new Set<string>()
      const queue = [screen.getAllByRole("radio")[0]]
      while (queue.length) {
        const from = queue.pop()!
        if (seen.has(from.getAttribute("aria-label")!)) continue
        seen.add(from.getAttribute("aria-label")!)
        for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
          act(() => from.focus())
          press(key)
          queue.push(document.activeElement as HTMLElement)
        }
      }
      return seen.size
    }
    expect(reach()).toBe(7)
    for (const { name } of PROVINCES) {
      fireEvent.click(place(name.en))
      expect(reach()).toBe(names().length)
      fireEvent.click(screen.getByRole("button", { name: "All of Nepal" }))
    }
  })

  it("submits ids, starts from a district alone, and resets", async () => {
    const { container } = render(<form><NepaliMapPicker name="home" required defaultValue={{ district: 4 }} /></form>)
    const form = container.querySelector("form")!
    const sent = () => Object.fromEntries(new FormData(form))
    expect(sent()).toEqual({ "home-district": "4", "home-province": "1" })
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull()
    fireEvent.click(place("Ilam"))
    expect(sent()).toEqual({ "home-district": "3", "home-province": "1" })
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(sent()["home-district"]).toBe("4")
  })

  it("needs a district when required, and does nothing when disabled", () => {
    const onValueChange = jest.fn()
    const { container } = render(<form><NepaliMapPicker required /><NepaliMapPicker disabled onValueChange={onValueChange} aria-label="Off" /></form>)
    const form = container.querySelector("form")!
    expect(form.checkValidity()).toBe(false)
    fireEvent.click(screen.getAllByRole("radio", { name: "Koshi" })[1])
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getAllByRole("radio", { name: "Koshi" })[0])
    expect(form.checkValidity()).toBe(false)
    fireEvent.click(place("Jhapa"))
    expect(form.checkValidity()).toBe(true)
  })
})
