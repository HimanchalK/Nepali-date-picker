"use client"

import { AwardIcon, GraduationCapIcon, UserPlusIcon } from "lucide-react"

import { useLanguage } from "@/lib/language"
import { NepaliTimeline } from "@/registry/nepali/ui/nepali-timeline"

export function TimelineDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliTimeline
      locale={locale}
      showGregorian
      className="max-w-sm"
      items={[
        { id: 1, title: say("Application received"), date: "2026-12-02", description: say("No. 234") },
        { id: 2, title: say("Documents checked"), date: "2026-12-14" },
        { id: 3, title: say("Interview"), date: "2026-12-24", status: "current", description: say("District Office, Bhaktapur") },
        { id: 4, title: say("Approval"), status: "upcoming" },
      ]}
    />
  )
}

export function TimelineGroupDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliTimeline
      locale={locale}
      groupBy="year"
      dateFormat="MMMM d"
      className="max-w-sm"
      items={[
        { id: 1, title: say("Joined as a trainee"), date: "2024-05-02", icon: <UserPlusIcon /> },
        { id: 2, title: say("Finished the training"), date: "2024-08-20", icon: <GraduationCapIcon /> },
        { id: 3, title: say("Promoted to officer"), date: "2025-07-17", icon: <AwardIcon /> },
      ]}
    />
  )
}
