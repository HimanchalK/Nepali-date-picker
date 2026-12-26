"use client"

import { NepaliAvatar } from "@/registry/nepali/ui/nepali-avatar"

const PEOPLE = ["सीता श्रेष्ठ", "श्रेष्ठ", "क्षेत्री", "ज्ञवाली", "त्रिपाठी", "Himanchal Khatiwada"]

export function AvatarDemo() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-5">
      {PEOPLE.map((name) => (
        <li key={name} className="flex w-20 flex-col items-center gap-2">
          <NepaliAvatar name={name} className="size-14" />
          <span aria-hidden className="text-center text-sm leading-tight">
            {name}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function AvatarStackDemo() {
  return (
    <div className="flex items-center -space-x-2">
      {PEOPLE.slice(0, 5).map((name) => (
        <NepaliAvatar key={name} name={name} className="ring-2 ring-card" />
      ))}
    </div>
  )
}
