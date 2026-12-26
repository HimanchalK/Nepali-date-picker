"use client"

import * as React from "react"
import { Tabs } from "radix-ui"

const TAB =
  "-mb-px h-11 cursor-pointer border-b-2 border-transparent px-3 text-[0.9375rem] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:border-brand data-[state=active]:font-medium data-[state=active]:text-foreground"

/**
 * `children` run on the first tab. They stay mounted, and keep their state.
 * Nothing is clipped, so that a list can hang over the edge.
 */
export function ExampleTabs({
  code,
  children,
}: {
  code: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Tabs.Root
      defaultValue="preview"
      className="rounded-xl border bg-card"
    >
      <Tabs.List aria-label="Example" className="flex border-b px-2">
        <Tabs.Trigger value="preview" className={TAB}>
          <span className="nudge leading-none">Preview</span>
        </Tabs.Trigger>
        <Tabs.Trigger value="code" className={TAB}>
          <span className="nudge leading-none">Code</span>
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content
        value="preview"
        forceMount
        tabIndex={-1}
        className="squared flex min-h-52 rounded-b-[inherit] items-center justify-center p-5 outline-none data-[state=inactive]:hidden sm:p-10 [&_[data-slot=input-group]]:bg-card [&_[data-slot=native-select]]:bg-card"
      >
        {children}
      </Tabs.Content>
      <Tabs.Content
        value="code"
        className="overflow-hidden rounded-b-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {code}
      </Tabs.Content>
    </Tabs.Root>
  )
}
