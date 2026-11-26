"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { CodeBlock } from "@/components/docs/code-block";

const bsDateType = `interface BSDate {
  year: number;    // e.g., 2081
  month: number;   // 0-11 (0 = Baishakh)
  day: number;     // 1-32
  hour?: number;   // 0-23 (optional)
  minute?: number; // 0-59 (optional)
}`;

const dateRangeType = `interface DateRange {
  start: BSDate | null;
  end: BSDate | null;
}`;

const utilsCode = `import {
  convertADToBS,     // (adDate: Date) => BSDate | null  (null outside 1975–2100 BS)
  convertBSToAD,     // (bsDate: BSDate) => Date | null  (null if invalid)
  addBSDays,         // (date: BSDate, days: number) => BSDate | null
  isValidBSDate,     // (date: BSDate) => boolean
  isDateWithinBounds,// (date: BSDate, min?: BSDate, max?: BSDate) => boolean
  getTodayBSDate,    // (options?: { timeZone?: string }) => BSDate | null
  formatBSDate,      // (date: BSDate | null, options?: { locale }) => string
  parseBSDateString, // (str: string) => BSDate | null  (accepts Devanagari digits)
} from 'nepali-date-picker';`;

const pickerProps = [
  { prop: "value", type: "BSDate | null", default: "-", desc: "Controlled value (null = no date)" },
  { prop: "defaultValue", type: "BSDate | null", default: "today", desc: "Initial value (uncontrolled)" },
  { prop: "onChange", type: "(date: BSDate) => void", default: "-", desc: "Called when date changes" },
  { prop: "locale", type: '"en" | "np"', default: '"en"', desc: "Display language" },
  { prop: "mode", type: '"inline" | "popover"', default: '"inline"', desc: "Display mode" },
  { prop: "minDate", type: "BSDate", default: "-", desc: "Minimum selectable date" },
  { prop: "maxDate", type: "BSDate", default: "-", desc: "Maximum selectable date" },
  { prop: "withTime", type: "boolean", default: "false", desc: "Show time picker; adds hour/minute/second to emitted dates" },
  { prop: "timeZone", type: "string", default: "local", desc: 'IANA zone that decides "today", e.g. "Asia/Kathmandu"' },
  { prop: "className", type: "string", default: "-", desc: "Additional CSS classes" },
];

const rangeProps = [
  { prop: "value", type: "DateRange", default: "-", desc: "Controlled range" },
  { prop: "defaultValue", type: "DateRange", default: "empty", desc: "Initial range (uncontrolled)" },
  { prop: "onChange", type: "(range: DateRange) => void", default: "-", desc: "Called when range changes" },
  { prop: "locale", type: '"en" | "np"', default: '"en"', desc: "Display language" },
  { prop: "minDate", type: "BSDate", default: "-", desc: "Minimum selectable date" },
  { prop: "maxDate", type: "BSDate", default: "-", desc: "Maximum selectable date" },
];

export default function ApiPage() {
  return (
    <article className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">API Reference</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Complete reference for all props and types.
          </p>
        </div>
      </motion.div>

      {/* BSDatePicker Props */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">BSDatePicker Props</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 font-semibold">Prop</th>
                <th className="text-left p-4 font-semibold">Type</th>
                <th className="text-left p-4 font-semibold">Default</th>
                <th className="text-left p-4 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {pickerProps.map((row) => (
                <tr key={row.prop}>
                  <td className="p-4 font-mono text-primary text-sm">{row.prop}</td>
                  <td className="p-4 font-mono text-muted-foreground text-xs">{row.type}</td>
                  <td className="p-4 text-muted-foreground">{row.default}</td>
                  <td className="p-4">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* BSDate Type */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">BSDate Type</h2>
        <CodeBlock code={bsDateType} />
      </section>

      {/* BSDateRangePicker Props */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">BSDateRangePicker Props</h2>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left p-4 font-semibold">Prop</th>
                <th className="text-left p-4 font-semibold">Type</th>
                <th className="text-left p-4 font-semibold">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rangeProps.map((row) => (
                <tr key={row.prop}>
                  <td className="p-4 font-mono text-primary text-sm">{row.prop}</td>
                  <td className="p-4 font-mono text-muted-foreground text-xs">{row.type}</td>
                  <td className="p-4">{row.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* DateRange Type */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">DateRange Type</h2>
        <CodeBlock code={dateRangeType} />
      </section>

      {/* Utility Functions */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Utility Functions</h2>
        <CodeBlock code={utilsCode} />
      </section>

      {/* CTA */}
      <div className="flex gap-4 pt-4">
        <Button asChild size="lg">
          <Link href="/docs/advanced">
            Advanced Usage
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
