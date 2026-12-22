import { DocsNav } from "@/components/docs/docs-nav"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <Header />
      <div className="mx-auto w-full max-w-5xl px-3 pt-8 sm:px-8">
        <DocsNav />
        <main className="rounded-md bg-card px-5 py-9 text-card-foreground shadow-sheet sm:px-12 sm:py-14">
          {children}
        </main>
      </div>
      <Footer />
    </>
  )
}
