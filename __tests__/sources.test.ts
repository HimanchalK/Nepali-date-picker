import { DOCS_PAGES } from "@/lib/docs"
import { SOURCES } from "@/lib/sources"

test.each(SOURCES)("$title has sources, a day and pages that exist", (group) => {
  expect(group.sources.length).toBeGreaterThan(0)
  expect(group.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  const pages = DOCS_PAGES.map(({ href }) => href)
  for (const href of group.usedBy) expect(pages).toContain(href)
  for (const { href } of group.sources) expect(href).toMatch(/^https:\/\//)
})
