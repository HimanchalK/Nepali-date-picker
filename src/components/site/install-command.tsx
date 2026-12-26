"use client"

import * as React from "react"

import { CopyButton } from "@/components/site/copy-button"
import { addCommand, RUNNERS } from "@/lib/site"

type Manager = keyof typeof RUNNERS
const MANAGERS = Object.keys(RUNNERS) as Manager[]

/** The install command of a registry item, for each package manager. */
export function InstallCommand({ item }: { item: string }) {
  const [manager, setManager] = React.useState<Manager>("npm")
  const command = addCommand(item, manager)

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border bg-code">
      <div
        role="group"
        aria-label="Package manager"
        className="relative flex items-center border-b px-2"
      >
        <span
          aria-hidden
          style={{ translate: `${MANAGERS.indexOf(manager) * 100}%` }}
          className="absolute -bottom-px left-2 h-0.5 w-14 bg-brand transition-[translate] duration-200 ease-out motion-reduce:transition-none"
        />
        {MANAGERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={manager === name}
            onClick={() => setManager(name)}
            className="h-10 w-14 cursor-pointer font-mono text-[0.8125rem] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:text-foreground"
          >
            {name}
          </button>
        ))}
        <CopyButton text={command} label="Copy command" className="ml-auto" />
      </div>
      <pre
        tabIndex={0}
        translate="no"
        className="px-4 py-3.5 font-mono text-[0.8125rem] leading-relaxed break-words whitespace-pre-wrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <code>{command}</code>
      </pre>
    </div>
  )
}
