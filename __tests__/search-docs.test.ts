import { DOCS, DOCS_PAGES } from "@/lib/docs"
import { searchDocs } from "@/lib/search-docs"

const find = (query: string) =>
  searchDocs(query).flatMap(({ pages }) => pages.map(({ title }) => title))

test.each([
  ["miti", "Date Picker"],
  ["मिति", "Date Input"],
  ["birthday", "Date Input"],
  ["thegana", "Address Picker"],
  ["ठेगाना", "Address Picker"],
  ["paisa", "Amount Input"],
  ["naam", "Name Input"],
  ["otp", "Code Input"],
  ["preeti", "Text Functions"],
  ["install", "Get Started"],
])("%s finds %s", (query, title) => {
  expect(find(query)).toContain(title)
})

test("the title that is typed comes first", () => {
  expect(find("calendar")[0]).toBe("Calendar")
  expect(find("map")[0]).toBe("Map Picker")
})

test("every page is found by its own title", () => {
  for (const { title } of DOCS_PAGES) expect(find(title)).toContain(title)
})

test("nonsense finds nothing, and no query finds everything", () => {
  expect(searchDocs("zzqx")).toEqual([])
  expect(searchDocs("")).toEqual(DOCS)
})
