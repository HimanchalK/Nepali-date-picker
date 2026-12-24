import { CodeBlock } from "@/components/docs/code-block"

export function DocsPage({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <article className="space-y-12">
      <header>
        <h1 className="font-title text-4xl leading-none sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-prose text-xl leading-snug text-muted-foreground">
          {description}
        </p>
      </header>
      {children}
    </article>
  )
}

export function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      id={title.toLowerCase().replace(/[^a-z]+/g, "-")}
      className="scroll-mt-6 space-y-4"
    >
      <h2 className="font-title text-2xl sm:text-3xl">{title}</h2>
      {children}
    </section>
  )
}

export function Text({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-prose text-[1.0625rem] leading-relaxed [&_code]:rounded-sm [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.8125rem]">
      {children}
    </p>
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
    <div className="rounded-lg border">
      <div className="flex min-h-32 items-center p-5 sm:p-8">{children}</div>
      <CodeBlock
        code={code}
        className="rounded-t-none rounded-b-lg border-x-0 border-b-0"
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
  rows: [string, string, string][]
}) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <table className="w-full text-base">
        <thead className="border-b-2 border-foreground text-left">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="py-2 pr-6 font-bold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(([name, type, description]) => (
            <tr key={name}>
              <td className="py-3 pr-6 align-top font-mono text-[0.8125rem] font-semibold">
                {name}
              </td>
              <td className="py-3 pr-6 align-top font-mono text-xs text-muted-foreground">
                {type}
              </td>
              <td className="min-w-56 py-3 align-top">{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
