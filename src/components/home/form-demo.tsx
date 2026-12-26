"use client"

import * as React from "react"

import { useLocale } from "@/components/home/playground"
import { NepaliApplicationForm } from "@/registry/nepali/blocks/nepali-application-form"

/** The application form, and what it would send, as it is filled in. */
export function FormDemo() {
  const locale = useLocale()
  const ref = React.useRef<HTMLDivElement>(null)
  const [values, setValues] = React.useState<[string, string][]>([])
  const [sent, setSent] = React.useState(false)

  // After the fields have updated, whichever way they were changed.
  const read = React.useCallback(() => {
    setTimeout(() => {
      const form = ref.current?.querySelector("form")
      if (!form) return
      setValues([...new FormData(form)].map(([k, v]) => [k, String(v)]))
    }, 50)
  }, [])
  React.useEffect(read, [read, locale])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <div
        ref={ref}
        onChange={() => {
          setSent(false)
          read()
        }}
        // Dates and suggestions are chosen with a click or a key.
        onClick={read}
        onKeyUp={read}
        onBlur={read}
        className="squared min-w-0 rounded-xl border p-3 sm:p-6"
      >
        <NepaliApplicationForm
          locale={locale}
          onSubmit={(event) => {
            event.preventDefault()
            setSent(true)
          }}
          onReset={() => {
            setSent(false)
            read()
          }}
          className="rounded-xl border bg-card p-4 sm:p-7"
        />
      </div>
      <div className="min-w-0 self-start overflow-hidden rounded-xl border bg-card lg:sticky lg:top-[calc(var(--header)+1.5rem)]">
        <div className="border-b px-4 py-3">
          <h3 className="text-lg leading-snug font-semibold">
            Your Server Gets
          </h3>
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {sent
              ? "Sent. Nothing left this page, it is only a demo."
              : "Changes as you fill in the form."}
          </p>
        </div>
        <dl
          translate="no"
          className="min-h-96 divide-y bg-code font-mono text-[0.8125rem]"
        >
          {values.map(([name, value]) => (
            <div key={name} className="flex gap-3 px-4 py-2">
              <dt className="w-36 shrink-0 text-muted-foreground">{name}</dt>
              <dd
                key={value}
                className={
                  value
                    ? "payload-new min-w-0 rounded-sm font-medium break-words"
                    : "text-muted-foreground"
                }
              >
                {value || "\u2013"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
