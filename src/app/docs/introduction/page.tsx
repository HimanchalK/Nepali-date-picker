"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar, Clock, Globe, Moon } from "lucide-react";
import { motion } from "framer-motion";
import { CodeBlock } from "@/components/docs/code-block";

const quickStartCode = `npm install nepali-date-picker`;

const usageCode = `import { BSDatePicker } from 'nepali-date-picker/components';

function App() {
  return <BSDatePicker />;
}`;

const features = [
  { icon: Calendar, title: "Single & Range Selection", desc: "Pick single dates or select date ranges with intuitive interaction." },
  { icon: Globe, title: "Multi-Locale", desc: "Switch between English and Nepali languages instantly." },
  { icon: Clock, title: "Time Picker", desc: "Optional time selection with intuitive hour/minute inputs." },
  { icon: Moon, title: "Dark Mode", desc: "Beautiful dark theme that adapts to system preferences." },
];

export default function IntroductionPage() {
  return (
    <article className="space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Introduction</h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            A beautiful, fully-featured Bikram Sambat (BS) date picker for React and Next.js applications.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid sm:grid-cols-2 gap-4 pt-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="p-5 rounded-xl border border-border bg-card hover:bg-accent/50 transition-colors"
            >
              <feature.icon className="w-8 h-8 text-primary mb-3" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Why Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">Why Nepali Date Picker?</h2>
        <p className="text-muted-foreground leading-relaxed">
          Nepal uses the Bikram Sambat (BS) calendar, which is approximately 56 years and 8 months ahead 
          of the Gregorian calendar. This component provides accurate BS date calculations and a beautiful 
          UI for date selection.
        </p>
      </section>

      {/* Key Features */}
      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Key Features</h3>
        <ul className="space-y-2 text-muted-foreground">
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <span><strong className="text-foreground">Accurate Calculations:</strong> Uses real BS month data for 1975-2100 BS</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <span><strong className="text-foreground">Controlled & Uncontrolled:</strong> Works as both controlled and uncontrolled component</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <span><strong className="text-foreground">Validation:</strong> Built-in min/max date validation</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-primary">•</span>
            <span><strong className="text-foreground">TypeScript:</strong> Full type definitions included</span>
          </li>
        </ul>
      </section>

      {/* Quick Start */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Quick Start</h2>
        <p className="text-muted-foreground">Get started in less than a minute:</p>
        <div className="space-y-4">
          <CodeBlock code={quickStartCode} filename="Terminal" />
          <CodeBlock code={usageCode} filename="App.tsx" />
        </div>
      </section>

      {/* CTA */}
      <div className="flex gap-4 pt-4">
        <Button asChild size="lg">
          <Link href="/docs/installation">
            Installation
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/docs/usage">
            Usage Guide
          </Link>
        </Button>
      </div>
    </article>
  );
}
