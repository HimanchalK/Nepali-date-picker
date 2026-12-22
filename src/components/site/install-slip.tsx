"use client"

import * as React from "react"
import { CopyIcon } from "lucide-react"

import { useCopy } from "@/components/site/use-copy"
import { addCommand, RUNNERS } from "@/lib/site"

type Manager = keyof typeof RUNNERS

/** The install command on a slip of paper, taped to the patro. */
export function InstallSlip({ item }: { item: string }) {
  const [manager, setManager] = React.useState<Manager>("npm")
  const [status, copy] = useCopy()
  const command = addCommand(item, manager)

  return (
    <div className="relative rounded-[3px] bg-[#fffdf5] text-[#17215a] shadow-[0_10px_24px_-8px_rgb(0_0_0/0.5)]">
      <span
        aria-hidden
        className="absolute -top-3 left-8 h-6 w-20 -rotate-3 bg-[#ffe9a3]/85 shadow-sm"
      />
      <span
        aria-hidden
        className="absolute -top-3 right-8 h-6 w-20 rotate-2 bg-[#ffe9a3]/85 shadow-sm"
      />

      <div
        role="group"
        aria-label="Package manager"
        className="flex gap-1 px-3 pt-4 sm:px-5"
      >
        {(Object.keys(RUNNERS) as Manager[]).map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={manager === name}
            onClick={() => setManager(name)}
            className="cursor-pointer rounded-full px-3 pt-1.5 pb-1 text-sm leading-none font-semibold text-[#55608c] outline-none hover:text-[#17215a] focus-visible:ring-2 focus-visible:ring-[#1d3aa8] aria-pressed:bg-[#17215a] aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 px-4 pt-3 pb-5 sm:flex-row sm:items-center sm:gap-5 sm:px-6">
        <code className="min-w-0 flex-1 font-mono text-[0.8125rem] leading-relaxed sm:text-sm lg:text-[0.9375rem]">
          {command.split("/").map((part, i) => (
            <React.Fragment key={i}>
              {i > 0 && "/"}
              {i > 0 && <wbr />}
              {part}
            </React.Fragment>
          ))}
        </code>
        <button
          type="button"
          onClick={() => copy(command)}
          className="press inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-[#cb1030] px-6 text-lg font-bold text-white outline-none hover:bg-[#b50e2b] focus-visible:ring-3 focus-visible:ring-[#1d3aa8] focus-visible:ring-offset-2"
        >
          <CopyIcon className="size-5" />
          <span className="pt-1">Copy</span>
        </button>
      </div>

      <p aria-live="polite" className="pointer-events-none absolute inset-0">
        {status !== "idle" && (
          <span className="absolute top-1/2 left-1/2 -translate-1/2 -rotate-8 rounded-md border-4 border-[#cb1030] bg-[#fffdf5]/90 px-5 pt-2 pb-1 font-poster text-2xl whitespace-nowrap text-[#cb1030] transition-[scale,opacity] duration-150 ease-in motion-reduce:transition-none starting:scale-160 starting:opacity-0">
            {status === "copied" ? "Copied" : "Select and copy it"}
          </span>
        )}
      </p>
    </div>
  )
}
