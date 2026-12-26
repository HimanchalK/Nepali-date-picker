"use client"

import * as React from "react"
import { Tabs } from "radix-ui"

const TAB =
  "h-11 w-22 cursor-pointer text-[0.9375rem] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-[state=active]:font-medium data-[state=active]:text-foreground"

/**
 * Radix moves the focus itself, which on the first click of a page looks like
 * the keyboard to the browser. Say that it was a mouse, so no ring is drawn.
 */
const focusByMouse = (event: React.MouseEvent<HTMLElement>) =>
  event.currentTarget.focus({ focusVisible: false } as FocusOptions)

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
      <Tabs.List aria-label="Example" className="relative flex border-b px-2 after:absolute after:-bottom-px after:left-2 after:h-0.5 after:w-22 after:bg-brand after:transition-[translate] after:duration-200 after:ease-out motion-reduce:after:transition-none has-[>[data-state=active]:last-child]:after:translate-x-full">
        <Tabs.Trigger value="preview" onMouseDown={focusByMouse} className={TAB}>
          <span className="leading-none">Preview</span>
        </Tabs.Trigger>
        <Tabs.Trigger value="code" onMouseDown={focusByMouse} className={TAB}>
          <span className="leading-none">Code</span>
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
        className="overflow-hidden rounded-b-[inherit] outline-none transition-opacity duration-150 starting:opacity-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {code}
      </Tabs.Content>
    </Tabs.Root>
  )
}
