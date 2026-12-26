/** Hides all but the bill, and what holds it no longer takes up room. */
const css = (paper: string) => `
@page { ${paper ? `size: ${paper};` : ""} margin: 8mm; }
@media print {
  body :not(:has([data-printing]), [data-printing], [data-printing] *) {
    display: none !important;
  }
  :has([data-printing]) {
    display: block !important;
    position: static !important;
    width: auto !important;
    max-width: none !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
    margin: 0 !important;
    padding: 0 !important;
    border: 0 !important;
    overflow: visible !important;
    background: none !important;
    box-shadow: none !important;
    transform: none !important;
    translate: none !important;
    scale: none !important;
    rotate: none !important;
  }
  :has([data-printing])::before,
  :has([data-printing])::after {
    display: none !important;
  }
  [data-printing] {
    margin: 0 auto !important;
  }
}`

/**
 * Opens the print dialog for one bill, without the page around it.
 * `paper` is a CSS page size, such as "A5" or "80mm 200mm". Without it, the
 * printer decides.
 */
export function printReceipt(receipt: Element | null, paper = "") {
  if (!receipt) return
  const style = document.createElement("style")
  style.textContent = css(paper)
  document.head.append(style)
  receipt.setAttribute("data-printing", "")
  window.addEventListener(
    "afterprint",
    () => {
      style.remove()
      receipt.removeAttribute("data-printing")
    },
    { once: true }
  )
  window.print()
}
