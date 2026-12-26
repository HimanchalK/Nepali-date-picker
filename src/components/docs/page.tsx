import Link from "next/link"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { TableOfContents } from "@/components/docs/table-of-contents"
import { ExampleTabs } from "@/components/docs/example-tabs"
import { SceneOnce } from "@/components/scenes/scene-card"
import { StillScene } from "@/components/scenes/scenes"
import { DOCS, DOCS_PAGES, slugify, titleCase, type DocsEntry } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { codeIn } from "@/lib/example-code"
import { cn } from "@/lib/utils"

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
  const { title, description, source, scene } = DOCS_PAGES[index]
  const group = DOCS.find(({ pages }) => pages.includes(DOCS_PAGES[index]))!
  const headings = sections.map((section) => ({
    id: slugify(section.title),
    title: titleCase(section.title),
  }))

  return (
    <div className="mx-auto flex w-full max-w-[64rem] gap-12 px-4 pt-8 sm:px-8 lg:pt-10">
      <article className="min-w-0 flex-1">
        <header
          className={
            scene &&
            "grid items-center gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_20rem] md:max-lg:grid-cols-1"
          }
        >
          <div className="min-w-0">
            <p className="mb-2 text-[0.9375rem] text-muted-foreground">
              {group.title}
            </p>
            <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-[2.75rem]">
              {title}
            </h1>
            <p className="mt-3 max-w-prose text-lg leading-snug text-muted-foreground">
              {description}
            </p>
            {source && (
              <a
                href={`${GITHUB_URL}/blob/main/${source}`}
                className="press group mt-4 inline-flex h-11 items-center gap-1.5 rounded-lg border bg-card px-3.5 font-medium outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="leading-none">Source on GitHub</span>
                <ArrowUpRightIcon
                  aria-hidden
                  className="size-4 text-muted-foreground transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              </a>
            )}
          </div>
          {scene && (
            <div className="w-full max-w-md">
              <SceneOnce name={scene}>
                <StillScene name={scene} className="rounded-xl" />
              </SceneOnce>
            </div>
          )}
        </header>
        <div className="mt-12 space-y-16">
          {sections.map(({ content }, i) => (
            <section key={headings[i].id} aria-labelledby={headings[i].id}>
              <h2
                id={headings[i].id}
                className="mb-4 text-2xl leading-snug font-semibold tracking-tight"
              >
                <a
                  href={`#${headings[i].id}`}
                  className="group rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {headings[i].title}
                  <span
                    aria-hidden
                    className="ml-2 text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    #
                  </span>
                </a>
              </h2>
              <div className="space-y-4">{content}</div>
            </section>
          ))}
        </div>
        <nav
          aria-label="Previous and next page"
          className="mt-20 mb-12 grid gap-4 sm:grid-cols-2"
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
  if (!page) return <span className="max-sm:hidden" />
  const Icon = next ? ArrowRightIcon : ArrowLeftIcon
  return (
    <Link
      href={page.href}
      rel={next ? "next" : "prev"}
      className={cn(
        "press group flex items-center gap-4 rounded-xl border bg-card px-4 py-3.5 outline-none hover:border-input hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        next && "flex-row-reverse text-right"
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "size-5 shrink-0 text-muted-foreground transition-[translate] duration-200 ease-out motion-reduce:transition-none",
          next ? "group-hover:translate-x-0.5" : "group-hover:-translate-x-0.5"
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted-foreground">
          {next ? "Next" : "Previous"}
        </span>
        <span className="block leading-snug font-medium">{page.title}</span>
      </span>
    </Link>
  )
}

export function Text({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-prose leading-relaxed [&_a]:rounded-sm [&_a]:underline [&_a]:decoration-foreground/40 [&_a]:underline-offset-4 [&_a]:outline-none [&_a]:transition-colors [&_a]:hover:decoration-current [&_a]:focus-visible:ring-2 [&_a]:focus-visible:ring-ring [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem]">
      {children}
    </p>
  )
}

export function Heading({ children }: { children: string }) {
  return (
    <h3 className="pt-6 text-lg leading-snug font-semibold">
      {titleCase(children)}
    </h3>
  )
}

/** A live example, and its source on a second tab. */
export function Example({
  code,
  en = code,
  fixed = false,
  children,
}: {
  code: string
  /** The code in English, where more changes than `codeIn` knows of. */
  en?: string
  /** The example is about one language, and keeps it. */
  fixed?: boolean
  children: React.ReactNode
}) {
  const [english, nepali] = fixed
    ? [code, code]
    : [codeIn(en, "en"), codeIn(code, "ne")]
  const block = (code: string) => (
    <CodeBlock code={code} className="rounded-none border-0" />
  )
  return (
    <ExampleTabs
      code={
        english === nepali ? (
          block(code)
        ) : (
          <>
            <div data-in="en">{block(english)}</div>
            <div data-in="ne">{block(nepali)}</div>
          </>
        )
      }
    >
      {children}
    </ExampleTabs>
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
      className="overflow-x-auto rounded-xl border bg-card outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            <tr key={i} className="hover:bg-accent/50">
              <td
                translate="no"
                className="px-4 py-3 align-top font-mono text-[0.8125rem] font-medium text-primary"
              >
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
