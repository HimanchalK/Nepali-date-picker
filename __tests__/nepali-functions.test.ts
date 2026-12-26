import { DISTRICTS, MUNICIPALITIES, PROVINCES } from "@/registry/nepali/lib/nepali-address"
import { fromDevanagariDigits, parseNepaliNumber, toDevanagariDigits } from "@/registry/nepali/lib/nepali-digits"
import { preetiToUnicode } from "@/registry/nepali/lib/nepali-preeti"
import { nepaliSlug, toRomanNepali } from "@/registry/nepali/lib/nepali-slug"
import { WORDS } from "@/registry/nepali/lib/nepali-words"

describe("digits", () => {
  it("change script and leave the rest", () => {
    expect(toDevanagariDigits("वडा 12, Rs. 3.50")).toBe("वडा १२, Rs. ३.५०")
    expect(toDevanagariDigits(-2081)).toBe("-२०८१")
    expect(fromDevanagariDigits("०१२३४५६७८९ and 5")).toBe("0123456789 and 5")
  })
  it("are read as a number", () => {
    for (const [text, number] of [["१,२३,४५६.५०", 123456.5], [" -५ ", -5], ["1२3", 123], [".५", 0.5], ["०", 0]] as const) expect(parseNepaliNumber(text)).toBe(number)
    for (const text of ["", "-", "१२ वडा", "१.२.३", "१,", ",१", "1e5", "Infinity", "पाँच"]) expect(parseNepaliNumber(text)).toBeNull()
  })
})

/** Unicode to Preeti, as a person types it. Only for these tests. */
const KEY: Record<string, string> = Object.fromEntries("ब a द b अ c म d भ e ा f न g ज h व j प k ल n य o उ p च r क s त t ग u ख v ध w ह x थ y श z स ; र / घ 3 छ 5 ट 6 ठ 7 ड 8 ढ 9 ञ ` ङ ª झ em फ km ण 0f ष if इ O ई O{ ऊ pm ऋ C ए P ऐ P] आ cf ओ cf] औ cf} ी L ु ' ू \" ृ [ े ] ै } ो f] ौ f} ं + ँ F ः M ् \\".split(" ").reduce<[string, string][]>((all, part, i, parts) => (i % 2 ? all : [...all, [part, parts[i + 1]]]), []))
const HALF: Record<string, string> = Object.fromEntries("ब A म D भ E न G ज H व J प K ल N च R क S त T ग U ख V ध W ह X थ Y श Z स : ण 0 ष i घ £ ञ ~".split(" ").reduce<[string, string][]>((all, part, i, parts) => (i % 2 ? all : [...all, [part, parts[i + 1]]]), []))
const WHOLE: [string, string][] = [["क्ष", "If"], ["त्र", "q"], ["ज्ञ", "1"], ["श्र", ">"], ["क्र", "qm"], ["क्त", "Qm"], ["त्त", "Q"], ["द्द", "2"], ["द्ध", "4"], ["द्य", "B"], ["द्व", "å"]]
function type(word: string) {
  return word.replace(/\u200d/g, "").replace(/(र्(?=[क-ह]))?((?:[क-ह]्)*[क-ह])([ा-ौ]?)([ँंः]?)|./g, (all, reph, cluster, sign, mark) => {
    if (!cluster) return KEY[all] ?? all
    let keys = ""
    for (let i = 0; i < cluster.length; ) {
      const whole = WHOLE.find(([text]) => cluster.startsWith(text, i))
      if (whole) { keys += whole[1]; i += whole[0].length; if (cluster[i] === "्") { keys += "\\"; i++ } }
      else if (i > 0 && cluster[i] === "र") { keys = keys.replace(/\\$/, "") + "|"; i++ }
      else if (cluster[i + 1] === "्") {
        // प्र is a whole प and the stroke.
        if (cluster[i + 2] === "र" && i + 3 === cluster.length) keys += KEY[cluster[i]]
        else keys += HALF[cluster[i]] ?? KEY[cluster[i]] + "\\"
        i += 2
      } else { keys += KEY[cluster[i]]; i++ }
    }
    return (sign === "ि" ? "l" : "") + keys + (sign && sign !== "ि" ? KEY[sign] : "") + (reph ? "{" : "") + (mark ? KEY[mark] : "")
  })
}

describe("preetiToUnicode", () => {
  it.each([
    ["g]kfn", "नेपाल"], ["g]kfnL", "नेपाली"], ["sf7df8f}+", "काठमाडौं"], ["d]/f] gfd l;tf xf] .", "मेरो नाम सिता हो ।"],
    ["g]kfn ;/sf/", "नेपाल सरकार"], ["lzIff dGqfno", "शिक्षा मन्त्रालय"], ["ljBfno", "विद्यालय"], ["k|wfgdGqL", "प्रधानमन्त्री"], ["sfo{qmd", "कार्यक्रम"],
    ["cfly{s jif{ @)*#÷*$", "आर्थिक वर्ष २०८३/८४"], ["kmf]g", "फोन"], ["em08f", "झण्डा"], ["pmhf{", "ऊर्जा"], ["O{Zj/", "ईश्वर"], ["P]g", "ऐन"], ["cf}ifwL", "औषधी"],
    ["s[ifs", "कृषक"], ["?kf+tl/t", "रुपांतरित"], ["-s_ blIf0f", "(क) दक्षिण"], ["ldlt M @)*#=)(=!!", "मिति : २०८३.०९.११"], ["lqme'jg", "क्रिभुवन"], ["lqe'jg", "त्रिभुवन"], ["k'm6an", "फुटबल"], ["lk|m", "फ्रि"], ["klg{", "पर्नि"], ["/fli6«o", "राष्ट्रिय"], ["lslt{k'/", "किर्तिपुर"], ["Joj:yf", "व्यवस्था"], ["7"+"\"nf]", "ठूलो"],
  ])("%s is %s", (preeti, unicode) => expect(preetiToUnicode(preeti)).toBe(unicode.normalize("NFC")))

  it("reads back every word and place that is typed", () => {
    const words = [...WORDS.trim().split(/\s+/).map((entry) => entry.split(":")[0]), ...[...PROVINCES, ...DISTRICTS, ...MUNICIPALITIES].flatMap(({ name }) => name.ne.split(/[\s.-]+/))]
      .filter((word) => word && !/़|\u200d/.test(word))
    expect(words.length).toBeGreaterThan(1500)
    expect(words.map((word) => [word, type(word), preetiToUnicode(type(word))]).filter(([word, , back]) => back !== word)).toEqual([])
  })
  it("never leaves a mark of its own behind", () => {
    let seed = 1
    const keys = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]|\\;:'\"+-=/?.,<>`~ "
    for (let i = 0; i < 3000; i++) {
      const text = Array.from({ length: 12 }, () => keys[(seed = (seed * 16807) % 2147483647) % keys.length]).join("")
      expect(preetiToUnicode(text)).not.toMatch(/[\ue000-\ue002]/)
    }
    expect(preetiToUnicode("")).toBe("")
  })
})

describe("nepaliSlug", () => {
  it.each([
    ["मेरो नाम", "mero-naam"], ["नेपाल सरकार", "nepal-sarkar"], ["काठमाडौं महानगरपालिका", "kathmandu-mahanagarpalika"], ["SEE २०८३ को नतिजा!", "see-2083-ko-natija"],
    ["श्री कृष्ण जन्माष्टमी", "shri-krishna-janmashtami"], ["प्रधानमन्त्री", "pradhanmantri"], ["विराटनगर", "viratnagar"], ["पोखरा", "pokhara"], ["कमला", "kamala"], ["छ", "chha"], ["ज्ञान", "gyaan"],
    ["बाँसुरी र सङ्गीत", "bansuri-ra-sangit"], ["Café — नयाँ मेनु", "cafe-naya-menu"], ["  a--b  ", "a-b"], ["It’s", "its"], ["!?", ""], ["", ""],
  ])("%s is %s", (text, slug) => expect(nepaliSlug(text)).toBe(slug))
  it("ends at a word when it is too long", () => {
    expect(nepaliSlug("मेरो नाम सीता हो", { maxLength: 12 })).toBe("mero-naam")
    expect(nepaliSlug("मेरो नाम सीता हो", { maxLength: 14 })).toBe("mero-naam-sita")
    expect(nepaliSlug("प्रधानमन्त्री", { maxLength: 5 })).toBe("pradh")
  })
  it("takes your own spellings", () => expect(nepaliSlug("सीता श्रेष्ठ", { words: { श्रेष्ठ: "Shresta" } })).toBe("sita-shresta"))
  it("is always fit for an address", () => {
    for (const { name } of MUNICIPALITIES) expect(nepaliSlug(name.ne)).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })
  it("spells places much as they are written", () => {
    const loose = (text: string) => text.toLowerCase().replace(/[wv]/g, "b").replace(/aa/g, "a").replace(/sh/g, "s")
    const all = DISTRICTS.filter(({ name }) => !/\s/.test(name.en))
    const same = all.filter(({ name }) => loose(nepaliSlug(name.ne)) === loose(name.en))
    expect(same.length / all.length).toBeGreaterThan(0.75)
  })
  it("romanizes a sentence and leaves the rest", () => expect(toRomanNepali("मेरो नाम Sita हो। १२")).toBe("mero naam Sita ho. 12"))
})
