import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { CodeBlock } from "@/components/docs/code-block"
import { Button } from "@/components/ui/button"

export function DocsPage({
  title,
  description,
  next,
  children,
}: {
  title: string
  description: string
  next?: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <article className="space-y-12">
      <header>
        <h1 className="mb-4 text-4xl font-bold tracking-tight">{title}</h1>
        <p className="text-xl leading-relaxed text-muted-foreground">
          {description}
        </p>
      </header>
      {children}
      {next && (
        <Button asChild size="lg">
          <Link href={next.href}>
            {next.label}
            <ArrowRight />
          </Link>
        </Button>
      )}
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
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </section>
  )
}

export function Text({ children }: { children: React.ReactNode }) {
  return (
    <p className="leading-relaxed text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm">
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
    <div className="overflow-hidden rounded-xl border">
      <div className="flex min-h-40 items-center justify-center p-6">
        {children}
      </div>
      <CodeBlock code={code} className="rounded-none border-x-0 border-b-0" />
    </div>
  )
}

export function PropsTable({ rows }: { rows: [string, string, string][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50 text-left">
          <tr>
            {["Name", "Type", "Description"].map((heading) => (
              <th key={heading} scope="col" className="p-4 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(([name, type, description]) => (
            <tr key={name}>
              <td className="p-4 font-mono">{name}</td>
              <td className="p-4 font-mono text-xs text-muted-foreground">
                {type}
              </td>
              <td className="p-4">{description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
