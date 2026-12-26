/** @jest-environment node */
import { existsSync, readFileSync } from "node:fs"

import { DOCS_PAGES } from "@/lib/docs"

const { items } = JSON.parse(readFileSync("registry.json", "utf8")) as {
  items: { name: string; dependencies?: string[]; registryDependencies?: string[]; files: { path: string }[]; cssVars?: object }[]
}
/** Comes with React, or with the button of shadcn/ui. */
const PROVIDED = ["react", "react-dom"]

describe.each(items.map((item) => [item.name, item] as const))("%s", (_, item) => {
  const paths = item.files.map(({ path }) => path)
  const sources = paths.map((path) => (existsSync(path) ? readFileSync(path, "utf8") : ""))
  const imports = [...new Set(sources.flatMap((source) => [...source.matchAll(/^(?:import .*|\} )from "([^"]+)"/gm)].map((match) => match[1])))]

  it("lists files that exist, once each", () => {
    expect(sources).not.toContain("")
    expect(new Set(paths).size).toBe(paths.length)
  })

  it("brings everything it imports, and nothing it doesn't", () => {
    const own = imports.filter((name) => name.startsWith("@/registry/")).map((name) => name.replace("@/", "src/"))
    for (const path of own) expect(paths.map((file) => file.replace(/\.tsx?$/, ""))).toContain(path)
    // Every file but the first is there because another needs it. A few come in pairs.
    const shadcn = imports.filter((name) => name.startsWith("@/components/ui/")).map((name) => name.split("/").at(-1)!)
    expect([...(item.registryDependencies ?? [])].sort()).toEqual(shadcn.sort())
    const packages = imports.filter((name) => !name.startsWith("@/")).map((name) => name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/"))
    expect([...(item.dependencies ?? [])].sort()).toEqual([...new Set(packages)].filter((name) => !PROVIDED.includes(name)).sort())
  })

  it("brings its colours", () => {
    // Only `DateLeaf` in the shared parts is red, and the fiscal year picker has none.
    const isShown = (source: string) => !source.includes("function DateLeaf") || sources.some((other) => other.includes("<DateLeaf"))
    if (sources.some((source) => /\b(text|bg|border)-saturday\b/.test(source) && isShown(source))) expect(item.cssVars).toMatchObject({ theme: { "color-saturday": "var(--saturday)" } })
  })
})

it("documents every item", () => {
  const readme = readFileSync("README.md", "utf8")
  for (const { name } of items) expect(readme).toContain(`\`${name}\``)
  for (const { source } of DOCS_PAGES) if (source) expect(existsSync(source)).toBe(true)
})
