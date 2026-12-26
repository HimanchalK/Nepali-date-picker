"use client"

import * as React from "react"

import { useLocale } from "@/components/home/playground"
import { NepaliApplicationForm } from "@/registry/nepali/blocks/nepali-application-form"

/** The application form, and exactly what it sends. */
export function FormDemo() {
  const locale = useLocale()
  const [sent, setSent] = React.useState<[string, string][]>()

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <NepaliApplicationForm
        locale={locale}
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSent([...data].map(([name, value]) => [name, String(value)]))
        }}
        onReset={() => setSent(undefined)}
        className="rounded-xl border bg-card p-5 sm:p-7"
      />
      <div className="min-w-0 self-start lg:sticky lg:top-8" aria-live="polite">
        <h3 className="text-lg font-semibold">Your server gets</h3>
        {sent ? (
          <dl className="mt-3 divide-y rounded-lg border bg-code font-mono text-[0.8125rem]">
            {sent.map(([name, value]) => (
              <div key={name} className="flex gap-3 px-4 py-2">
                <dt className="w-36 shrink-0 text-muted-foreground">{name}</dt>
                <dd className="min-w-0 font-medium break-words">
                  {value || "(empty)"}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-1 text-muted-foreground">
            Fill in the form and send it. Nothing leaves this page: the values
            appear here.
          </p>
        )}
      </div>
    </div>
  )
}
