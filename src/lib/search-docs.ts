import { DOCS, type DocsEntry } from "@/lib/docs"
import {
  createSearchIndex,
  searchIndex,
} from "@/registry/nepali/lib/nepali-search"

export type DocsGroup = (typeof DOCS)[number]

const index = createSearchIndex(
  DOCS.flatMap((group) =>
    group.pages.map((page) => ({
      value: page.href,
      label: page.title,
      description: page.description,
      keywords: [group.title, page.keywords ?? ""],
      page,
    }))
  )
)

/**
 * Finds pages of the docs with the library's own search: "miti", "मिति" and
 * "date" all find the date fields. The group with the best page comes first.
 */
export function searchDocs(query: string): DocsGroup[] {
  const groups = new Map<DocsGroup, DocsEntry[]>()
  for (const { page } of searchIndex(index, query)) {
    const group = DOCS.find(({ pages }) => pages.includes(page))!
    groups.set(group, [...(groups.get(group) ?? []), page])
  }
  return [...groups].map(([group, pages]) => ({ ...group, pages }))
}
