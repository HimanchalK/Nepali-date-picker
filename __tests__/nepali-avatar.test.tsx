import { fireEvent, render, screen } from "@testing-library/react"

import { firstLetter, getInitials } from "@/registry/nepali/lib/nepali-initials"
import { WORDS } from "@/registry/nepali/lib/nepali-words"
import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"

describe("firstLetter", () => {
  it.each([
    ["श्रेष्ठ", "श्रे"], ["क्षेत्री", "क्षे"], ["राम", "रा"], ["सीता", "सी"], ["ज्ञवाली", "ज्ञ"], ["त्रिपाठी", "त्रि"], ["कृष्ण", "कृ"],
    ["आयुष", "आ"], ["अञ्जली", "अ"], ["ईश्वर", "ई"], ["अंशु", "अं"], ["चाँदनी", "चाँ"], ["संजय", "सं"], ["स्मृति", "स्मृ"], ["ऋषि", "ऋ"],
    ["न्यौपाने", "न्यौ"], ["ह्वाङ", "ह्वा"], ["स्त्री", "स्त्री"], ["ॐ", "ॐ"], ["छन्", "छ"], ["म्", "म"],
    ["sita", "S"], ["Émile", "É"], ["(ram)", "R"], ["५", "५"], ["", ""], ["।", ""],
  ])("of %s is %s", (word, letter) => expect(firstLetter(word)).toBe(letter))

  it("is as a browser splits every known word", () => {
    const segmenter = new Intl.Segmenter("ne", { granularity: "grapheme" })
    for (const word of WORDS.trim().split(/\s+/).map((entry) => entry.split(":")[0])) {
      // Older engines split conjuncts, so only compare where they agree on them.
      const first = [...segmenter.segment(word)][0].segment
      if (!first.endsWith("्") && first !== word) expect([word, firstLetter(word)]).toEqual([word, first])
      expect(word.startsWith(firstLetter(word))).toBe(true)
    }
  })
})

describe("getInitials", () => {
  it.each([
    ["सीता श्रेष्ठ", undefined, "सी"], ["सीता कुमारी श्रेष्ठ", 2, "सीश्रे"], ["Sita Kumari Shrestha", undefined, "SS"], ["Sita", undefined, "S"],
    ["Sita Shrestha", 1, "S"], ["डा. श्रेष्ठ", undefined, "श्रे"], ["Dr. Ram Thapa", undefined, "RT"], ["श्रीमती गीता राई", undefined, "गी"],
    ["श्रीकृष्ण", undefined, "श्री"], ["श्री", undefined, "श्री"], ["  ", undefined, ""], ["", undefined, ""], ["क.ख. शर्मा", 2, "कश"],
  ])("of %s (%s) are %s", (name, count, initials) => expect(getInitials(name, count)).toBe(initials))
})

describe("NepaliAvatar", () => {
  it("says the whole name, and shows its initial", () => {
    render(<NepaliAvatar name="श्रेष्ठ" />)
    expect(screen.getByRole("img", { name: "श्रेष्ठ" })).toHaveTextContent("श्रे")
  })
  it("always has the same colour for a name", () => {
    const { container } = render(<><NepaliAvatar name="सीता" /><NepaliAvatar name="सीता " /><NepaliAvatar name="राम" /></>)
    const colours = [...container.querySelectorAll("span[data-slot]")].map((avatar) => avatar.getAttribute("style"))
    expect(colours[0]).toBe(colours[1])
  })
  it("shows a photo once it has loaded, and initials if it fails", () => {
    const { container, rerender } = render(<NepaliAvatar name="राम" src="/a.png" />)
    const photo = () => container.querySelector("img")!
    expect(photo()).toHaveClass("opacity-0")
    fireEvent.load(photo())
    expect(photo()).not.toHaveClass("opacity-0")
    rerender(<NepaliAvatar name="राम" src="/b.png" />)
    expect(photo()).toHaveClass("opacity-0")
    fireEvent.error(photo())
    expect(photo()).toHaveClass("opacity-0")
    expect(container).toHaveTextContent("रा")
  })
})
