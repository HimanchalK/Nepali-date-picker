"use client";

import { motion } from "framer-motion";
import { CodeBlock } from "@/components/docs/code-block";
import { CollapsibleCode } from "@/components/docs/collapsible-code";
import BSDatePicker, { BSDateRangePicker } from "@/components/BSDatePicker";
import { useState } from "react";

const rangeCode = `import { BSDateRangePicker } from 'nepali-date-picker/components';

<BSDateRangePicker 
  onChange={({ start, end }) => {
    console.log('Start:', start);
    console.log('End:', end);
  }}
/>`;

const validationCode = `<BSDatePicker 
  minDate={{ year: 2081, month: 0, day: 1 }}
  maxDate={{ year: 2081, month: 11, day: 30 }}
/>`;

const conversionCode = `import { convertADToBS, convertBSToAD } from 'nepali-date-picker';

// AD to BS (uses the Date's local calendar day; null if out of range)
const bsDate = convertADToBS(new Date(2024, 3, 13));
// Result: { year: 2081, month: 0, day: 1 }

// BS to AD
const adDate = convertBSToAD({ year: 2081, month: 0, day: 1 });
// Result: Date object for 2024-04-13`;

const formCode = `import { Controller, useForm } from 'react-hook-form';

function MyForm() {
  const { control } = useForm();

  return (
    <Controller
      name="birthDate"
      control={control}
      render={({ field }) => (
        <BSDatePicker 
          value={field.value}
          onChange={field.onChange}
        />
      )}
    />
  );
}`;

export default function AdvancedPage() {
  const [minYear, setMinYear] = useState(2081);
  const [maxYear, setMaxYear] = useState(2082);

  return (
    <article className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Advanced Usage</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Advanced patterns and configurations for complex use cases.
          </p>
        </div>
      </motion.div>

      {/* Date Range */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Date Range Selection</h2>
        <p className="text-muted-foreground">
          Use <code className="bg-muted px-1.5 py-0.5 rounded text-sm">BSDateRangePicker</code> for selecting date ranges:
        </p>
        <CollapsibleCode code={rangeCode} title="View Code">
          <div className="flex justify-center">
            <BSDateRangePicker onChange={() => {}} />
          </div>
        </CollapsibleCode>
      </section>

      {/* Dynamic Validation */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Dynamic Validation</h2>
        <p className="text-muted-foreground">
          Control selectable dates by updating <code className="bg-muted px-1.5 py-0.5 rounded text-sm">minDate</code> and <code className="bg-muted px-1.5 py-0.5 rounded text-sm">maxDate</code>:
        </p>
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex gap-6 mb-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Min Year</label>
              <input 
                type="number" 
                value={minYear} 
                onChange={(e) => setMinYear(Number(e.target.value))}
                className="border border-border rounded-lg px-3 py-2 w-28 bg-background"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Max Year</label>
              <input 
                type="number" 
                value={maxYear} 
                onChange={(e) => setMaxYear(Number(e.target.value))}
                className="border border-border rounded-lg px-3 py-2 w-28 bg-background"
              />
            </div>
          </div>
          <div className="flex justify-center">
            <BSDatePicker 
              mode="inline"
              minDate={{ year: minYear, month: 0, day: 1 }}
              maxDate={{ year: maxYear, month: 11, day: 30 }}
            />
          </div>
        </div>
        <CodeBlock code={validationCode} />
      </section>

      {/* AD/BS Conversion */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">AD to BS Conversion</h2>
        <p className="text-muted-foreground">
          Convert between Gregorian (AD) and Bikram Sambat (BS) dates:
        </p>
        <CodeBlock code={conversionCode} />
      </section>

      {/* Form Integration */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Form Integration</h2>
        <p className="text-muted-foreground">
          Works seamlessly with form libraries like React Hook Form:
        </p>
        <CodeBlock code={formCode} />
      </section>
    </article>
  );
}
