"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { CollapsibleCode } from "@/components/docs/collapsible-code";
import { LivePlayground } from "@/components/docs/live-playground";
import BSDatePicker from "@/components/BSDatePicker";
import { useState } from "react";
import { BSDate } from "@/lib/bs-calendar/types";

const uncontrolledCode = `<BSDatePicker 
  defaultValue={{ year: 2081, month: 0, day: 1 }}
  onChange={(date) => console.log(date)}
/>`;

const controlledCode = `const [date, setDate] = useState({ year: 2081, month: 0, day: 15 });

<BSDatePicker 
  value={date}
  onChange={setDate}
/>`;

const withTimeCode = `<BSDatePicker withTime />`;

export default function UsagePage() {
  const [controlledDate, setControlledDate] = useState<BSDate>({ year: 2081, month: 0, day: 15 });

  return (
    <article className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Usage Guide</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Learn how to use the Nepali Date Picker in your application.
          </p>
        </div>
      </motion.div>

      {/* Interactive Playground */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Interactive Playground</h2>
        <p className="text-muted-foreground">Try different configurations in real-time:</p>
        <LivePlayground />
      </section>

      {/* Uncontrolled Mode */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Uncontrolled Mode</h2>
        <p className="text-muted-foreground">
          The simplest way to use the date picker. It manages its own state internally.
        </p>
        <CollapsibleCode code={uncontrolledCode} title="View Code">
          <div className="flex justify-center">
            <BSDatePicker 
              defaultValue={{ year: 2081, month: 0, day: 1 }}
              mode="inline"
            />
          </div>
        </CollapsibleCode>
      </section>

      {/* Controlled Mode */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Controlled Mode</h2>
        <p className="text-muted-foreground">
          For full control, use the <code className="bg-muted px-1.5 py-0.5 rounded text-sm">value</code> prop with <code className="bg-muted px-1.5 py-0.5 rounded text-sm">onChange</code>.
        </p>
        <CollapsibleCode code={controlledCode} title="View Code">
          <div className="flex flex-col items-center gap-4">
            <BSDatePicker 
              value={controlledDate}
              onChange={setControlledDate}
              mode="inline"
            />
            <p className="text-sm font-mono px-4 py-2 bg-muted rounded-lg">
              Selected: {controlledDate.year}/{controlledDate.month + 1}/{controlledDate.day}
            </p>
          </div>
        </CollapsibleCode>
      </section>

      {/* With Time */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">With Time Selection</h2>
        <p className="text-muted-foreground">
          Enable time picker by adding the <code className="bg-muted px-1.5 py-0.5 rounded text-sm">withTime</code> prop:
        </p>
        <CollapsibleCode code={withTimeCode} title="View Code">
          <div className="flex justify-center">
            <BSDatePicker withTime mode="inline" />
          </div>
        </CollapsibleCode>
      </section>

      {/* CTA */}
      <div className="flex gap-4 pt-4">
        <Button asChild size="lg">
          <Link href="/docs/api">
            API Reference
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
