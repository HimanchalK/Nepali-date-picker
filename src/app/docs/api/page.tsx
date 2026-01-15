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
  convertADToBS,     // (adDate: Date) => BSDate
  convertBSToAD,     // (bsDate: BSDate) => Date | null
  isValidBSDate,     // (date: BSDate) => boolean
  getTodayBSDate,    // () => BSDate
  formatBSDate,      // (date: BSDate) => string
} from 'nepali-date-picker';`;

const pickerProps = [
  { prop: "value", type: "BSDate", default: "-", desc: "Controlled value" },
  { prop: "defaultValue", type: "BSDate", default: "today", desc: "Initial value (uncontrolled)" },
  { prop: "onChange", type: "(date: BSDate) => void", default: "-", desc: "Called when date changes" },
  { prop: "locale", type: '"en" | "np"', default: '"en"', desc: "Display language" },
  { prop: "mode", type: '"inline" | "popover"', default: '"inline"', desc: "Display mode" },
  { prop: "minDate", type: "BSDate", default: "-", desc: "Minimum selectable date" },
  { prop: "maxDate", type: "BSDate", default: "-", desc: "Maximum selectable date" },
  { prop: "withTime", type: "boolean", default: "false", desc: "Show time picker" },
  { prop: "className", type: "string", default: "-", desc: "Additional CSS classes" },
];

const rangeProps = [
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
