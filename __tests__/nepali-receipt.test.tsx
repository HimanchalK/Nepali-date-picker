import { render, screen } from "@testing-library/react"

import { getReceiptTotals } from "@/registry/nepali/lib/nepali-receipt"
import { printReceipt } from "@/registry/nepali/lib/nepali-receipt-print"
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
      amounts: [1000, 99.99], subtotal: 1099.99, discount: 100, taxable: 999.99, exempt: 0, vat: 130, total: 1129.99,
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
  it("takes a discount in percent", () => {
    expect(getReceiptTotals([{ name: "a", rate: 1000 }], { discount: "5%", vatPercent: 13 })).toMatchObject({ discount: 50, taxable: 950, vat: 123.5, total: 1073.5 })
    expect(getReceiptTotals([{ name: "a", rate: 50 }], { discount: "150%" }).total).toBe(0)
    expect(getReceiptTotals([{ name: "a", rate: 50 }], { discount: "x%" as "5%" }).total).toBe(50)
  })
  it("charges no VAT on exempt items, which share the discount", () => {
    expect(getReceiptTotals([{ name: "rice", rate: 3000, exempt: true }, { name: "soap", rate: 1000 }], { discount: 400, vatPercent: 13 }))
      .toMatchObject({ exempt: 2700, taxable: 900, vat: 117, total: 3717 })
    expect(getReceiptTotals([{ name: "rice", rate: 3000, exempt: true }], { vatPercent: 13 })).toMatchObject({ taxable: 0, vat: 0, total: 3000 })
  })
  it("finds the VAT in rates that have it", () => {
    expect(getReceiptTotals([{ name: "a", rate: 113 }], { vatPercent: 13, ratesIncludeVat: true })).toMatchObject({ taxable: 100, vat: 13, total: 113 })
  })
  it("comes to its parts with exempt items and VAT in the rates too", () => {
    const p = (n: number) => Math.round(n * 100)
    for (let i = 1; i < 2000; i++) {
      const t = getReceiptTotals([{ name: "a", rate: i * 1.37, exempt: true }, { name: "b", rate: i / 3 }], { discount: `${i % 13}%`, vatPercent: 13, ratesIncludeVat: i % 2 > 0 })
      expect(p(t.taxable) + p(t.exempt) + p(t.vat)).toBe(p(t.total))
      if (i % 2) expect(p(t.subtotal) - p(t.discount)).toBe(p(t.total))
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
  it("shows what a tax invoice has to show", () => {
    render(
      <NepaliReceipt {...props} layout="sheet" title="कर बीजक" locale="ne" issueDate="2026-12-27" signature vatPercent={13} copy={2}
        customer={{ name: "सगरमाथा विद्यालय", address: "झापा", pan: "300000001" }}
        items={[{ name: "ल्यापटप", detail: "१४ इन्च", hsCode: "8471", rate: 98000, quantity: 5 }]} />
    )
    const bill = screen.getByRole("article", { name: "कर बीजक, बिल नं. १०२४" })
    for (const text of ["सि.नं.", "८४७१", "१४ इन्च", "९८,०००.००", "४,९०,०००.००", "झापा", "३०००००००१", "२०८३ पौष १२", "बिक्रेताको सही", "प्रतिलिपि २", "रु. ५,५३,७००.००"])
      expect(bill).toHaveTextContent(text)
    expect(screen.getAllByRole("columnheader")).toHaveLength(6)
  })
  it("tells the VAT in the total, and does not add it", () => {
    render(<NepaliReceipt {...props} items={[{ name: "Momo", rate: 226 }]} vatPercent={13} ratesIncludeVat />)
    expect(screen.getByRole("article")).toHaveTextContent("226.00TotalRs. 226.00In this totalTaxable amount200.00VAT 13%26.00")
  })
  it("marks exempt items, and works out the change", () => {
    render(<NepaliReceipt {...props} items={[{ name: "Rice", rate: 100, exempt: true }, { name: "Soap", rate: 100 }]} vatPercent={13} discount="10%" received={500} />)
    const bill = screen.getByRole("article")
    for (const text of ["No VAT", "Discount 10%-20.00", "Exempt amount90.00", "Taxable amount90.00", "Change308.30"]) expect(bill).toHaveTextContent(text)
  })
})

describe("a bill that is paid in part", () => {
  const props = { seller: { name: "A" }, date: "2026-12-26", items: [{ name: "Rice", rate: 1000.1 }] }
  it("shows what is left to pay", () => {
    const { rerender } = render(<NepaliReceipt {...props} received={400} />)
    const bill = screen.getByRole("article")
    expect(bill).toHaveTextContent("Received400.00Left to pay600.10")
    expect(bill).not.toHaveTextContent("Change")
    rerender(<NepaliReceipt {...props} received={0} locale="ne" />)
    expect(bill).toHaveTextContent("तिर्न बाँकी१,०००.१०")
  })
  it("has no such line when it is paid, or when nobody said", () => {
    const { rerender } = render(<NepaliReceipt {...props} received={1000.1} />)
    for (const text of ["Left to pay", "Change"]) expect(screen.getByRole("article")).not.toHaveTextContent(text)
    rerender(<NepaliReceipt {...props} />)
    expect(screen.getByRole("article")).not.toHaveTextContent("Left to pay")
  })
})

describe("printReceipt", () => {
  it("prints only the bill, and tidies up", () => {
    render(<NepaliReceipt seller={{ name: "A" }} date="2026-12-26" items={[]} />)
    const bill = screen.getByRole("article")
    const print = jest.fn(() => {
      expect(bill).toHaveAttribute("data-printing")
      expect(document.head).toHaveTextContent("size: A5")
      // Tailwind 4 centres a dialog with this, not with transform.
      expect(document.head).toHaveTextContent("translate: none !important")
    })
    window.print = print
    printReceipt(bill, "A5")
    expect(print).toHaveBeenCalled()
    window.dispatchEvent(new Event("afterprint"))
    expect(bill).not.toHaveAttribute("data-printing")
    expect(document.head).not.toHaveTextContent("size: A5")
    printReceipt(null)
    expect(print).toHaveBeenCalledTimes(1)
  })
})
