import Link from "next/link"
import { BookOpenIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import { Hero } from "@/components/site/hero"
import { Papers } from "@/components/site/papers"

const code = `import { NepaliDatePicker } from
  "@/components/ui/nepali-date-picker"

const [date, setDate] = React.useState<Date>()

<NepaliDatePicker
  value={date}
  onValueChange={setDate}
/>`

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />

        <section className="mx-auto mt-24 w-full max-w-6xl px-4 sm:px-8">
          <h2 className="font-title text-4xl sm:text-5xl">
            Forms you know, already working
          </h2>
          <p className="mt-2 mb-12 text-xl">
            Every date, address, amount and phone number here is a real component. Fill them in.
          </p>
          <Papers />
        </section>

        <section className="mx-auto mt-24 grid w-full max-w-6xl items-center gap-8 px-4 sm:px-8 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
          <div>
            <h2 className="font-title text-4xl sm:text-5xl">
              Copy it, then it’s yours
            </h2>
            <p className="mt-4 text-xl leading-snug">
              The shadcn CLI puts the source in your project. It wears your
              theme’s colours, and you can change any line.
            </p>
            <Link
              href="/docs"
              className="press mt-7 inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#1d3aa8] px-6 text-lg font-bold text-white outline-none hover:bg-[#17308c] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <BookOpenIcon className="size-5" />
              <span className="pt-1">Read the docs</span>
            </Link>
          </div>
          <CodeBlock
            code={code}
            className="shadow-[0_14px_22px_-10px_rgb(9_38_34/0.45)] lg:rotate-1"
          />
        </section>
      </main>
      <Footer />
    </>
  )
}
