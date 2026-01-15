"use client";

import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BSDatePicker, { BSDateRangePicker } from "@/components/BSDatePicker";
import { Suspense, useState } from "react";
import { BSDate } from "@/lib/bs-calendar/types";
import { PickerSkeleton } from "@/components/docs/picker-skeleton";

export function DemoSection() {
  const [date, setDate] = useState<BSDate>({ year: 2081, month: 0, day: 15 });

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
            Explore different modes and configurations. All demos are fully interactive.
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
              <TabsTrigger value="single" className="transition-all">Single Date</TabsTrigger>
              <TabsTrigger value="range" className="transition-all">Date Range</TabsTrigger>
              <TabsTrigger value="time" className="transition-all">With Time</TabsTrigger>
              <TabsTrigger value="validation" className="transition-all">Validation</TabsTrigger>
            </TabsList>

            <div className="bg-card rounded-xl p-8 border border-border shadow-sm">
              <TabsContent value="single" className="mt-0">
                <div className="flex flex-col items-center gap-6">
                  <Suspense fallback={<PickerSkeleton />}>
                    <BSDatePicker 
                      value={date}
                      onChange={setDate}
                      mode="inline" 
                    />
                  </Suspense>
                  <div className="text-sm text-muted-foreground font-mono bg-muted px-4 py-2 rounded-lg">
                    Selected: {date.year}/{date.month + 1}/{date.day}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="range" className="mt-0">
                <div className="flex flex-col items-center gap-6">
                  <Suspense fallback={<PickerSkeleton />}>
                    <BSDateRangePicker 
                      onChange={(range) => console.log("Range:", range)}
                    />
                  </Suspense>
                </div>
              </TabsContent>

              <TabsContent value="time" className="mt-0">
                <div className="flex flex-col items-center gap-6">
                  <Suspense fallback={<PickerSkeleton />}>
                    <BSDatePicker 
                      mode="inline"
                      withTime
                    />
                  </Suspense>
                </div>
              </TabsContent>

              <TabsContent value="validation" className="mt-0">
                <div className="flex flex-col items-center gap-6">
                  <p className="text-sm text-muted-foreground mb-4">
                    Only dates from 2081/01/01 to 2081/06/30 are selectable.
                  </p>
                  <Suspense fallback={<PickerSkeleton />}>
                    <BSDatePicker 
                      mode="inline"
                      defaultValue={{ year: 2081, month: 2, day: 15 }}
                      minDate={{ year: 2081, month: 0, day: 1 }}
                      maxDate={{ year: 2081, month: 5, day: 30 }}
                    />
                  </Suspense>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </motion.div>
      </div>
    </section>
  );
}
