import { render, screen } from "@testing-library/react"

import { getReceiptTotals } from "@/registry/nepali/lib/nepali-receipt"
import { NepaliReceipt } from "@/registry/nepali/ui/nepali-receipt"

describe("getReceiptTotals", () => {
  it("adds up in whole paisa", () => {
    expect(getReceiptTotals([{ name: "a", rate: 0.1 }, { name: "b", rate: 0.2 }]).total).toBe(0.3)
    expect(getReceiptTotals([{ name: "a", rate: 1.15, quantity: 3 }]).total).toBe(3.45)
    // 1.005 is a little less than it says, in binary.
    expect(getReceiptTotals([{ name: "a", rate: 1.005 }]).total).toBe(1.01)
  })
  it("takes the discount off before VAT", () => {
    expect(getReceiptTotals([{ name: "a", rate: 500, quantity: 2 }, { name: "b", rate: 99.99 }], { discount: 100, vatPercent: 13 })).toEqual({
      amounts: [1000, 99.99], subtotal: 1099.99, discount: 100, taxable: 999.99, vat: 130, total: 1129.99,
    })
  })
  it("always comes to its parts", () => {
    for (let i = 1; i < 2000; i++) {
      const t = getReceiptTotals([{ name: "a", rate: i * 1.37, quantity: (i % 7) + 0.5 }, { name: "b", rate: i / 3 }], { discount: i % 11, vatPercent: 13 })
      const p = (n: number) => Math.round(n * 100)
      expect(p(t.amounts[0]) + p(t.amounts[1])).toBe(p(t.subtotal))
      expect(p(t.subtotal) - p(t.discount) + p(t.vat)).toBe(p(t.total))
    }
  })
  it("has limits", () => {
    expect(getReceiptTotals([]).total).toBe(0)
    expect(getReceiptTotals([{ name: "a", rate: 50 }], { discount: 80 }).total).toBe(0)
    expect(getReceiptTotals([{ name: "a", rate: 50 }], { discount: -80 }).total).toBe(50)
  })
})

describe("NepaliReceipt", () => {
  const props = {
    seller: { name: "श्री गणेश स्टोर्स", address: "भक्तपुर", pan: "301234567" }, number: 1024, date: "2026-12-26", customer: "सीता श्रेष्ठ",
    items: [{ name: "चामल", rate: 1850, quantity: 2, unit: "बोरा" }, { name: "चिनी", rate: 95, quantity: 1.5, unit: "केजी" }],
  }
  it("shows a bill in Nepali", () => {
    render(<NepaliReceipt {...props} discount={42.5} vatPercent={13} paidBy="नगद" locale="ne" />)
    const bill = screen.getByRole("article", { name: "बिल नं. १०२४" })
    for (const text of ["३०१२३४५६७", "२०८३ पौष ११", "२ बोरा", "१.५ केजी", "१४२.५०", "३,८४२.५०", "-४२.५०", "मू.अ.कर १३%", "४९४.००", "रु. ४,२९४.००", "चार हजार दुई सय चौरान्नब्बे रुपैयाँ मात्र", "नगद"])
      expect(bill).toHaveTextContent(text)
  })
  it("leaves out the lines it has nothing for", () => {
    render(<NepaliReceipt {...props} number={undefined} customer={undefined} />)
    const bill = screen.getByRole("article", { name: "Bill" })
    for (const text of ["VAT", "Discount", "Subtotal", "Paid by", "Name", "undefined"]) expect(bill).not.toHaveTextContent(text)
    expect(bill).toHaveTextContent("Three thousand eight hundred forty-two rupees and fifty paisa only")
  })
  it("keeps the line of VAT at 0%", () => {
    render(<NepaliReceipt {...props} vatPercent={0} />)
    expect(screen.getByRole("article")).toHaveTextContent("VAT 0%0.00")
  })
})
