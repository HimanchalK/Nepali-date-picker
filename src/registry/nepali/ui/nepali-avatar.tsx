"use client"

import * as React from "react"
import { cn } from "cn"

import { getInitials } from "@/registry/nepali/lib/nepali-initials"

export interface NepaliAvatarProps
  extends Omit<React.ComponentProps<"span">, "children"> {
  /** Name of the person, in Nepali or English. Read out by screen readers. */
  name: string
  /** A photo. The initials show until it has loaded, and if it can't. */
  src?: string | null
  /** 1 or 2 initials. By default 1 in Nepali and 2 in English. */
  count?: 1 | 2
}

/** The same colour for the same name, everywhere and every time. */
function hueOf(name: string) {
  let hash = 0
  for (const char of name.trim()) hash = (hash * 31 + char.codePointAt(0)!) | 0
  // Twelve hues that can be told apart.
  return (Math.abs(hash) % 12) * 30
}

/**
 * Photo or initials of a person. Nepali initials are whole syllables, so
 * श्रेष्ठ is श्रे and not श.
 */
export function NepaliAvatar({
  name,
  src,
  count,
  className,
  style,
  ...props
}: NepaliAvatarProps) {
  /** The photo that has loaded, so that a new one starts over. */
  const [loaded, setLoaded] = React.useState<string | null>(null)
  const initials = getInitials(name, count)
  // Conjuncts and signs are wide. Count the letters, not the signs above them.
  const width = initials.replace(/[ऀ-ःिीुूृेैँं]/g, "").length

  return (
    <span
      role="img"
      aria-label={name}
      data-slot="nepali-avatar"
      className={cn(
        "@container relative inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full align-middle text-white select-none",
        className
      )}
      style={{
        backgroundColor: `oklch(0.47 0.12 ${hueOf(name)})`,
        ...style,
      }}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "leading-none font-semibold whitespace-nowrap",
          width < 3 ? "text-[42cqi]" : width < 5 ? "text-[34cqi]" : "text-[26cqi]"
        )}
      >
        {initials}
      </span>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- works in any framework
        <img
          key={src}
          src={src}
          alt=""
          // One that loaded before React did sends no event.
          ref={(image) => {
            if (image?.complete && image.naturalWidth > 0) setLoaded(src)
          }}
          onLoad={() => setLoaded(src)}
          onError={() => setLoaded(null)}
          className={cn(
            "absolute inset-0 size-full object-cover",
            loaded !== src && "opacity-0"
          )}
        />
      )}
    </span>
  )
}
