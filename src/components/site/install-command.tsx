"use client"

import * as React from "react"

import { CopyButton } from "@/components/site/copy-button"
import { addCommand, RUNNERS } from "@/lib/site"

type Manager = keyof typeof RUNNERS

/** The install command of a registry item, for each package manager. */
export function InstallCommand({ item }: { item: string }) {
  const [manager, setManager] = React.useState<Manager>("npm")
  const command = addCommand(item, manager)

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border bg-code">
      <div
        role="group"
        aria-label="Package manager"
        className="flex items-center border-b px-2"
      >
        {(Object.keys(RUNNERS) as Manager[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={manager === name}
            onClick={() => setManager(name)}
            className="-mb-px h-10 cursor-pointer border-b-2 border-transparent px-2.5 font-mono text-[0.8125rem] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:border-foreground aria-pressed:text-foreground"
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
