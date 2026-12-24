import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { TableOfContents } from "@/components/docs/table-of-contents"
import { DOCS_PAGES, slugify, type DocsEntry } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"

export interface DocsSection {
  title: string
  content: React.ReactNode
}

/** A page of the docs. Its title and description come from `lib/docs`. */
export function DocsPage({
  href,
  sections,
}: {
  href: string
  sections: DocsSection[]
}) {
  const index = DOCS_PAGES.findIndex((page) => page.href === href)
  const { title, description, source } = DOCS_PAGES[index]
  const headings = sections.map((section) => ({
    id: slugify(section.title),
    title: section.title,
  }))

  return (
    <div className="mx-auto flex w-full max-w-[64rem] gap-12 px-4 pt-8 sm:px-8 lg:pt-10">
      <article className="min-w-0 flex-1">
        <header>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-prose text-lg leading-snug text-muted-foreground">
            {description}
          </p>
          {source && (
            <a
              href={`${GITHUB_URL}/blob/main/${source}`}
              className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-sm font-medium underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-2 focus-visible:ring-ring"
            >
              Source on GitHub
              <ArrowUpRightIcon className="size-4 text-muted-foreground" />
            </a>
          )}
        </header>
        <div className="mt-10 space-y-14">
          {sections.map(({ title, content }, i) => (
            <section key={title} aria-labelledby={headings[i].id}>
              <h2
                id={headings[i].id}
                className="group mb-4 text-2xl leading-snug font-semibold tracking-tight"
              >
                <a
                  href={`#${headings[i].id}`}
                  className="rounded-sm outline-none hover:underline hover:decoration-2 hover:underline-offset-6 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {title}
                </a>
              </h2>
              <div className="space-y-4">{content}</div>
            </section>
          ))}
        </div>
        <nav
          aria-label="Previous and next page"
          className="mt-16 mb-12 flex justify-between gap-4"
        >
          <PagerLink page={DOCS_PAGES[index - 1]} />
          <PagerLink page={DOCS_PAGES[index + 1]} next />
        </nav>
      </article>
      <TableOfContents headings={headings} />
    </div>
  )
}

function PagerLink({ page, next }: { page?: DocsEntry; next?: boolean }) {
  if (!page) return <span />
  return (
    <Link
      href={page.href}
      rel={next ? "next" : "prev"}
      className="inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
    >
      {!next && <ArrowLeftIcon className="size-4 shrink-0" />}
      <span className="nudge leading-tight">
        <span className="sr-only">{next ? "Next: " : "Previous: "}</span>
        {page.title}
      </span>
      {next && <ArrowRightIcon className="size-4 shrink-0" />}
    </Link>
  )
}

export function Text({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-prose leading-relaxed [&_a]:rounded-sm [&_a]:underline [&_a]:underline-offset-4 [&_a]:outline-none [&_a]:hover:decoration-2 [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem]">
      {children}
    </p>
  )
}

export function Heading({ children }: { children: string }) {
  return (
    <h3 className="pt-5 text-lg leading-snug font-semibold">{children}</h3>
  )
}

/** A live example with its source underneath. */
export function Example({
  code,
  children,
}: {
  code: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-lg border bg-card">
      <div className="flex min-h-44 items-center justify-center p-5 sm:p-8">
        {children}
      </div>
      <CodeBlock
        code={code}
        className="rounded-t-none border-x-0 border-b-0"
      />
    </div>
  )
}

export function PropsTable({
  label,
  headings = ["Name", "Type", "Description"],
  rows,
}: {
  /** Names the table for screen readers. */
  label: string
  headings?: string[]
  rows: [React.ReactNode, string, React.ReactNode][]
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className="overflow-x-auto rounded-lg border outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table className="w-full text-[0.9375rem] leading-snug">
        <thead className="border-b bg-code text-left">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-2.5 font-medium">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(([name, type, description], i) => (
            <tr key={i}>
              <td className="px-4 py-3 align-top font-mono text-[0.8125rem] font-medium">
                {name}
              </td>
              <td className="px-4 py-3 align-top font-mono text-xs leading-5 text-muted-foreground">
                {type}
              </td>
              <td className="min-w-56 px-4 py-3 align-top">{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
