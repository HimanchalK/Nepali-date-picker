import { useState } from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"

import { fromRomanizedLayout } from "@/registry/nepali/lib/nepali-layout"
import { createWordList, followText, suggestWords, toNepaliText, transliterate } from "@/registry/nepali/lib/nepali-text"
import { WORDS } from "@/registry/nepali/lib/nepali-words"
import { NepaliTextInput } from "@/registry/nepali/ui/nepali-text-input"

describe("transliterate", () => {
  it.each([
    ["nepaal", "नेपाल"], ["Nepaal", "नेपाल"], ["namaste", "नमस्ते"], ["syaangjaa", "स्याङ्जा"],
    ["shreShTha", "श्रेष्ठ"], ["khatiwaDaa", "खतिवडा"], ["taamaang", "तामाङ"], ["gyawaalii", "ज्ञवाली"],
    ["kRiShNa", "कृष्ण"], ["laxmii", "लक्ष्मी"], ["raajendra", "राजेन्द्र"], ["himaanchal", "हिमाञ्चल"],
    ["shraddhaa", "श्रद्धा"], ["vishwavidyaalaya", "विश्वविद्यालय"], ["raaShTriya", "राष्ट्रिय"],
    ["suurya", "सूर्य"], ["garyo", "गर्‍यो"], ["hunchha", "हुन्छ"], ["garchhan\\", "गर्छन्"],
    ["gaau~", "गाउँ"], ["bhaeko", "भएको"], ["bhaai", "भाइ"], ["ghaNTaa", "घण्टा"], ["ganggaa", "गङ्गा"],
    ["gangaa", "गङ्गा"], ["sangh", "सङ्घ"], ["sankhyaa", "सङ्ख्या"], ["saMvidhaan", "संविधान"],
    ["duHkha", "दुःख"], ["hRidaya", "हृदय"], ["maanchhe", "मान्छे"], ["paaTan", "पाटन"], ["mahaan\\", "महान्"],
    ["bhaaShaa", "भाषा"], ["chhaataa", "छाता"], ["raamro", "राम्रो"], ["vigyaan", "विज्ञान"],
  ])("writes %s", (roman, nepali) => expect(transliterate(roman)).toBe(nepali))
})

describe("suggestWords", () => {
  it.each([
    ["himanchal", "हिमाञ्चल"], ["Khatiwada", "खतिवडा"], ["shrestha", "श्रेष्ठ"], ["tamang", "तामाङ"],
    ["bhattarai", "भट्टराई"], ["lakshmi", "लक्ष्मी"], ["laxmi", "लक्ष्मी"], ["kathmandu", "काठमाडौं"],
    ["birtamode", "बिर्तामोड"], ["pokhara", "पोखरा"], ["cha", "छ"], ["thulo", "ठूलो"], ["ramko", "रामको"],
    ["gharma", "घरमा"], ["nepalko", "नेपालको"], ["manchheharu", "मान्छेहरू"], ["rama", "रमा"], ["ram", "राम"],
    ["tapai", "तपाईं"], ["tapain", "तपाईं"], ["chhaina", "छैन"], ["hoina", "होइन"], ["uslai", "उसलाई"],
    ["mobile", "मोबाइल"], ["email", "इमेल"], ["bata", "बाट"], ["NEPAL", "NEPAL"],
    ["aayush", "आयुष"], ["kaamal", "कामल"], ["kamal", "कमल"], ["bikash", "विकास"],
    ["vidyalaya", "विद्यालय"], ["vidyalay", "विद्यालय"], ["rastriya", "राष्ट्रिय"], ["hridaya", "हृदय"],
    ["samaya", "समय"], ["maya", "माया"], ["abhinaya", "अभिनय"], ["malai", "मलाई"], ["kharab", "खराब"],
    ["shahi", "शाही"], ["milan", "मिलन"], // names, before सही and मिलान
    ["kirana", "किराना"], ["bhandar", "भण्डार"], ["biskut", "बिस्कुट"], ["biscuit", "बिस्कुट"], ["annapurna", "अन्नपूर्णा"],
    ["saman", "सामान"], ["dokan", "दोकान"], ["store", "स्टोर"], ["packet", "प्याकेट"], ["kg", "केजी"], ["liter", "लिटर"],
    ["pant", "पन्त"], ["mal", "मल्ल"], ["bata", "बाट"], // not पाइन्ट, माल and वटा
  ])("puts the usual spelling of %s first", (roman, nepali) => expect(suggestWords(roman)[0]).toBe(nepali))

  it("follows the rules for words it doesn't know", () => {
    expect(suggestWords("jhilimili")[0]).toBe("झिलिमिली")
    expect(suggestWords("dupla")).toContain("डुप्ला")
    expect(suggestWords("")).toEqual([])
  })

  it("knows your own words first", () => {
    const words = createWordList(["रामा", "ह्वाङ:whang"])
    expect(suggestWords("rama", { words })[0]).toBe("रामा")
    expect(suggestWords("whang", { words })[0]).toBe("ह्वाङ")
  })

  it("can produce every word in its list", () => {
    for (const entry of WORDS.trim().split(/\s+/)) {
      expect(entry).toMatch(/^[ऀ-ॣ\u200d]+(:[a-z]+(,[a-z]+)*)?$/)
    }
  })
})

it("converts whole sentences", () => {
  expect(toNepaliText("mero naam sita ho | ward 5")).toMatch(/^मेरो नाम सीता हो । .* ५$/)
  expect(toNepaliText("नमस्ते, sathi!")).toBe("नमस्ते, साथी!")
})

it.each([["nepalI", "नेपाली"], ["qa[piMg", "टाइपिंग"], ["HB/yas", "अभ्यास"], ["k/z", "क्ष"], ["5.", "५।"]])(
  "writes %s in the Romanized layout",
  (keys, nepali) => expect(fromRomanizedLayout(keys)).toBe(nepali)
)

describe("followText", () => {
  it.each([
    ["", "", "Sita", "सीता"],
    ["सिता", "sita", "sita Thapa", "सिता थापा"], // a corrected word stays
    ["सिता थापा", "sita thapa", "ram sita thapa", "राम सिता थापा"],
    ["सीता कुमारी थापा", "sita thapa", "sita thap", "सीता कुमारी थापा"], // rewritten
    ["", "sita", "sita t", "सीता त"], // emptied, so it starts over
    ["सीता", "sita", "", ""],
    ["", "", "SITA THAPA", "सीता थापा"],
  ])("%s, from %s to %s", (nepali, before, after, result) =>
    expect(followText(nepali, before, after)).toBe(result)
  )
})

describe("NepaliTextInput", () => {
  const field = () => screen.getByRole<HTMLInputElement>("textbox")
  function type(text: string) {
    for (const char of text) {
      const input = field()
      const at = input.selectionStart ?? input.value.length
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
      act(() => {
        input.focus()
        setter.call(input, input.value.slice(0, at) + char + input.value.slice(at))
        input.setSelectionRange(at + 1, at + 1)
        input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: char }))
      })
    }
  }

  it("writes each word when it ends", () => {
    function Form() {
      const [text, setText] = useState("")
      return <NepaliTextInput value={text} onValueChange={setText} />
    }
    render(<Form />)
    type("mero naam")
    expect(field()).toHaveValue("मेरो naam")
    expect(screen.getAllByRole("option")[0]).toHaveTextContent("नाम")
    type(" ")
    expect(field()).toHaveValue("मेरो नाम ")
    type("5")
    expect(field()).toHaveValue("मेरो नाम ५")
    expect(screen.queryByRole("listbox")).toBeNull()
  })

  it("takes another spelling with the arrows, and Enter doesn't submit", () => {
    render(<NepaliTextInput />)
    type("ram")
    fireEvent.keyDown(field(), { key: "ArrowDown" })
    expect(fireEvent.keyDown(field(), { key: "Enter" })).toBe(false)
    expect(field()).toHaveValue("रम")
    expect(fireEvent.keyDown(field(), { key: "Enter" })).toBe(true)
  })

  it("edits the word at the caret, not the last one", async () => {
    render(<NepaliTextInput defaultValue="राम हो" />)
    field().setSelectionRange(4, 4)
    type("mero ")
    expect(field()).toHaveValue("राम मेरो हो")
    await act(async () => {})
    expect(field().selectionStart).toBe(9)
  })

  it("keeps a word after Escape, and everything in English", () => {
    render(<NepaliTextInput />)
    type("Dell")
    fireEvent.keyDown(field(), { key: "Escape" })
    type(" ")
    expect(field()).toHaveValue("Dell ")
    fireEvent.click(screen.getByRole("button", { name: /change how you type/ }))
    fireEvent.click(screen.getByRole("button", { name: /^English Letters stay/ }))
    type("a 5")
    expect(field()).toHaveValue("Dell a 5")
  })

  it("explains each way of typing, and Escape closes only the menu", () => {
    const onKeyDown = jest.fn()
    render(<div onKeyDown={onKeyDown}><NepaliTextInput locale="ne" /></div>)
    const button = screen.getByRole("button", { name: /टाइप गर्ने तरिका/ })
    expect(button).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(button)
    const menu = screen.getByRole("group", { name: "कसरी टाइप गर्ने?" })
    expect(menu).toHaveTextContent("“namaste” लेख्दा नमस्ते बन्छ")
    expect(screen.getByRole("button", { pressed: true })).toHaveTextContent("नेपाली, उच्चारणअनुसार")
    fireEvent.keyDown(menu, { key: "Escape" })
    expect(screen.queryByRole("group", { name: "कसरी टाइप गर्ने?" })).toBeNull()
    expect(onKeyDown).not.toHaveBeenCalled()
    expect(field()).toHaveFocus()
  })

  it("finishes the word on blur, and resets with its form", async () => {
    const { container } = render(<form><NepaliTextInput name="name" defaultValue="सीता" /></form>)
    field().setSelectionRange(4, 4)
    type(" thapa")
    fireEvent.blur(field())
    const form = container.querySelector("form")!
    expect(new FormData(form).get("name")).toBe("सीता थापा")
    await act(async () => {
      form.reset()
      await new Promise((done) => setTimeout(done))
    })
    expect(field()).toHaveValue("सीता")
  })

  it("writes a word once, also if English letters are left in it", () => {
    render(<NepaliTextInput />)
    type("NEPAL ma ")
    expect(field()).toHaveValue("NEPAL म ")
  })

  it("keeps a whole email after Escape, and then goes on in Nepali", () => {
    render(<NepaliTextInput />)
    type("sita")
    fireEvent.keyDown(field(), { key: "Escape" })
    type("5@gmail.com naam ")
    expect(field()).toHaveValue("sita5@gmail.com नाम ")
  })

  it("writes a word that a phone sends together with its space", () => {
    render(<NepaliTextInput />)
    const input = field()
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!
    const compose = (text: string) =>
      act(() => {
        setter.call(input, text)
        input.setSelectionRange(text.length, text.length)
        input.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertCompositionText", isComposing: true }))
      })
    act(() => input.focus())
    fireEvent.compositionStart(input)
    compose("naam")
    compose("naam ")
    fireEvent.compositionEnd(input, { data: "naam " })
    expect(input).toHaveValue("नाम ")
  })

  it("types with the Romanized layout, from keys or from a phone", () => {
    render(<NepaliTextInput defaultScript="layout" />)
    field().focus()
    for (const key of "nepal") fireEvent.keyDown(field(), { key })
    type("I")
    expect(field()).toHaveValue("नेपाली")
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(fireEvent.keyDown(field(), { key: "a", ctrlKey: true })).toBe(true)
  })

  it("keeps to maxLength on blur", () => {
    render(<NepaliTextInput maxLength={4} />)
    type("xx")
    fireEvent.blur(field())
    expect(field().value).toHaveLength(4)
  })
})
