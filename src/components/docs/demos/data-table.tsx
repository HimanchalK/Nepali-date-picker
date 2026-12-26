"use client"

import { ROLL, useStudentColumns } from "@/components/docs/demos/shared"
import { useLanguage } from "@/lib/language"
import { NepaliDataTable } from "@/registry/nepali/ui/nepali-data-table"

export function TableDemo() {
  const { locale, say } = useLanguage()
  return (
    <NepaliDataTable
      caption={say("Students")}
      columns={useStudentColumns()}
      rows={ROLL}
      search
      pageSize={5}
      defaultSort={{ key: "name", direction: "asc" }}
      locale={locale}
    />
  )
}
