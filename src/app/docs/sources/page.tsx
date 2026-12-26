import Link from "next/link"

import { DocsPage, Text } from "@/components/docs/page"
import { DOCS_PAGES, docsMetadata } from "@/lib/docs"
import { GITHUB_URL } from "@/lib/site"
import { SOURCES } from "@/lib/sources"
import { NepaliDate } from "@/registry/nepali/ui/nepali-display"

export const metadata = docsMetadata("/docs/sources")

const link =
  "rounded-sm underline decoration-foreground/40 underline-offset-4 outline-none transition-colors hover:decoration-current focus-visible:ring-2 focus-visible:ring-ring"

export default function Page() {
  return (
    <DocsPage
      href="/docs/sources"
      sections={[
        ...SOURCES.map(({ title, checked, usedBy, sources, open }) => ({
          title,
          content: (
            <>
              <ul className="divide-y border-y">
                {sources.map(({ title, href, use }) => (
                  <li key={href} className="py-3.5">
                    <a href={href} className={`${link} font-medium text-primary`}>
                      {title}
                    </a>
                    <p className="mt-0.5 leading-normal text-muted-foreground">
                      {use}
                    </p>
                  </li>
                ))}
              </ul>
              {open && <Text>{open}</Text>}
              <p className="text-[0.9375rem] text-muted-foreground">
                Used by{" "}
                {usedBy.map((href, i) => (
                  <span key={href}>
                    {i > 0 && (i === usedBy.length - 1 ? " and " : ", ")}
                    <Link href={href} className={`${link} text-foreground`}>
                      {DOCS_PAGES.find((page) => page.href === href)!.title}
                    </Link>
                  </span>
                ))}
                . Checked on <NepaliDate value={checked} showGregorian />
              </p>
            </>
          ),
        })),
        {
          title: "Found a mistake?",
          content: (
            <Text>
              Tell us on <a href={`${GITHUB_URL}/issues`}>GitHub</a>, with a link
              to a better source if you have one.
            </Text>
          ),
        },
      ]}
    />
  )
}
