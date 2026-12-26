"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import type { NepaliColumn } from "@/registry/nepali/ui/nepali-data-table"

export interface Student {
  id: number
  name: string
  joined: string
  village: string
  fee: number | null
}

export const ROLL: Student[] = [
  { id: 1, name: "सीता श्रेष्ठ", joined: "2026-04-14", village: "भक्तपुर", fee: 12500 },
  { id: 2, name: "ज्ञानु राई", joined: "2025-04-20", village: "धरान", fee: 8750.5 },
  { id: 3, name: "राम बहादुर थापा", joined: "2024-05-02", village: "पोखरा", fee: 125000 },
  { id: 4, name: "क्षितिज अधिकारी", joined: "2026-04-16", village: "बुटवल", fee: null },
  { id: 5, name: "अनिता गुरुङ", joined: "2025-12-01", village: "लमजुङ", fee: 9800 },
  { id: 6, name: "पूजा पौडेल", joined: "2023-04-18", village: "चितवन", fee: 1234567 },
  { id: 7, name: "त्रिलोचन जोशी", joined: "2026-07-17", village: "डोटी", fee: 15000 },
  { id: 8, name: "कमला चौधरी", joined: "2024-04-15", village: "कैलाली", fee: 11200 },
]

export function useStudentColumns() {
  const { say } = useLanguage()
  return React.useMemo<NepaliColumn<Student>[]>(
    () => [
      { key: "name", header: say("Name") },
      { key: "village", header: say("Address") },
      { key: "joined", header: say("Joining date"), type: "date" },
      { key: "fee", header: say("Fee (Rs.)"), type: "amount", total: true },
    ],
    [say]
  )
}
