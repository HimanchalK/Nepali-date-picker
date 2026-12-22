"use client";

import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePickerDemo, InputDemo, NepaliDemo, RangeDemo } from "@/components/docs/demos";

const demos = [
  { value: "single", label: "Single", demo: <DatePickerDemo /> },
  { value: "range", label: "Range", demo: <RangeDemo /> },
  { value: "input", label: "Input", demo: <InputDemo /> },
  { value: "nepali", label: "नेपाली", demo: <NepaliDemo /> },
];

export function DemoSection() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Interactive Demos
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Pick a date, a range, or type one in.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto"
        >
          <Tabs defaultValue="single" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              {demos.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>{label}</TabsTrigger>
              ))}
            </TabsList>

            <div className="bg-card rounded-xl p-8 border border-border shadow-sm">
              {demos.map(({ value, demo }) => (
                <TabsContent key={value} value={value} className="mt-0 flex min-h-24 items-center justify-center">
                  {demo}
                </TabsContent>
              ))}
            </div>
          </Tabs>
        </motion.div>
      </div>
    </section>
  );
}
