"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "framer-motion";
import { CodeBlock } from "@/components/docs/code-block";

const npmCode = `npm install nepali-date-picker`;
const yarnCode = `yarn add nepali-date-picker`;
const pnpmCode = `pnpm add nepali-date-picker`;

const basicSetup = `import { BSDatePicker } from 'nepali-date-picker/components';

function MyComponent() {
  return (
    <BSDatePicker 
      defaultValue={{ year: 2081, month: 0, day: 1 }}
      onChange={(date) => console.log(date)}
    />
  );
}`;

const typescriptCode = `import { BSDatePicker, type BSDate } from 'nepali-date-picker/components';

const handleChange = (date: BSDate) => {
  console.log(date.year, date.month, date.day);
};`;

const included = [
  "BSDatePicker - Main date picker component",
  "BSDateRangePicker - Date range selection",
  "Core logic utilities (validators, converters)",
  "TypeScript type definitions",
  "Dark mode support",
];

export default function InstallationPage() {
  return (
    <article className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Installation</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Install the Nepali Date Picker package and get started in minutes.
          </p>
        </div>
      </motion.div>

      {/* Requirements */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Requirements</h2>
        <ul className="space-y-2 text-muted-foreground">
          <li className="flex items-center gap-2">
            <span className="text-primary">•</span> React 18 or later
          </li>
          <li className="flex items-center gap-2">
            <span className="text-primary">•</span> Tailwind CSS (recommended)
          </li>
          <li className="flex items-center gap-2">
            <span className="text-primary">•</span> Next.js 13+ (optional)
          </li>
        </ul>
      </section>

      {/* Package Installation */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Package Installation</h2>
        <p className="text-muted-foreground">Install using your preferred package manager:</p>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-medium">npm</p>
            <CodeBlock code={npmCode} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">yarn</p>
            <CodeBlock code={yarnCode} />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">pnpm</p>
            <CodeBlock code={pnpmCode} />
          </div>
        </div>
      </section>

      {/* Basic Setup */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Basic Setup</h2>
        <p className="text-muted-foreground">Import and use the component:</p>
        <CodeBlock code={basicSetup} filename="MyComponent.tsx" />
      </section>

      {/* TypeScript */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">TypeScript Support</h2>
        <p className="text-muted-foreground">Full TypeScript definitions included:</p>
        <CodeBlock code={typescriptCode} filename="types-example.ts" />
      </section>

      {/* What's Included */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">What&apos;s Included</h2>
        <div className="space-y-3">
          {included.map((item, i) => (
            <motion.div 
              key={item} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3"
            >
              <Check className="w-5 h-5 text-green-500 shrink-0" />
              <span className="text-muted-foreground">{item}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <div className="flex gap-4 pt-4">
        <Button asChild size="lg">
          <Link href="/docs/usage">
            Usage Guide
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
