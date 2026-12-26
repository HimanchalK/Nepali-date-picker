"use client"

import * as React from "react"

import { useLanguage } from "@/lib/language"
import { NepaliCodeInput } from "@/registry/nepali/ui/nepali-code-input"

export function CodeDemo() {
  const { locale, t } = useLanguage()
  const [code, setCode] = React.useState("")
  const isWrong = code.length === 6 && code !== "123456"
  return (
    <div className="space-y-3">
      <NepaliCodeInput
        value={code}
        onValueChange={setCode}
        onResend={() => {}}
        resendAfter={30}
        aria-invalid={isWrong}
        aria-describedby="code-help"
        locale={locale}
      />
      <p id="code-help" role="status" className="text-sm">
        {isWrong
          ? t("That is not the code. Try 123456.", "कोड मिलेन। १२३४५६ प्रयास गर्नुहोस्।")
          : code.length === 6
            ? t("Thank you, the code is right.", "धन्यवाद, कोड मिल्यो।")
            : t("Enter the code sent to 98XXXXXX12.", "९८XXXXXX१२ मा पठाइएको कोड लेख्नुहोस्।")}
      </p>
    </div>
  )
}
