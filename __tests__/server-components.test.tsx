/** @jest-environment node */
import { readFileSync } from "fs"
import { renderToStaticMarkup } from "react-dom/server"

import { NepaliAmount, NepaliDate } from "@/registry/nepali/ui/nepali-display"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

describe("components that work on a server", () => {
  it.each(["display", "receipt"])("%s has no state", (name) => {
    const source = readFileSync(`src/registry/nepali/ui/nepali-${name}.tsx`, "utf8")
    expect(source).not.toMatch(/"use client"|React\.use|onClick/)
  })
  it("draws them without a browser", () => {
    expect(renderToStaticMarkup(<NepaliDate value="2026-12-26" locale="ne" />)).toContain("२०८३ पौष ११")
    expect(renderToStaticMarkup(<NepaliAmount value={1234567} />)).toContain("Rs. 12,34,567")
    expect(renderToStaticMarkup(<NepaliReceipt animated seller={{ name: "A" }} date="2026-12-26" items={[{ name: "b", rate: 5 }]} />)).toContain("26 Dec 2026")
  })
})
