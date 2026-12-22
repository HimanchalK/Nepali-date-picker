import { DocsNav } from "@/components/docs/docs-nav"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { Sheet } from "@/components/site/sheet"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <Sheet className="grid gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-14">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <DocsNav />
        </div>
        <main className="min-w-0">{children}</main>
      </Sheet>
      <Footer />
    </>
  )
}
