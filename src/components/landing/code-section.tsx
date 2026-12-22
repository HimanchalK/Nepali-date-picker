"use client";

import { motion } from "framer-motion";

const codeExample = `import { NepaliDatePicker } from "@/components/ui/nepali-date-picker"

export function MyForm() {
  const [date, setDate] = React.useState<Date>()

  return (
    <NepaliDatePicker
      value={date}
      onValueChange={setDate}
      locale="ne"
      captionLayout="dropdown"
    />
  )
}`;

export function CodeSection() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple to Use
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            The value is a normal Date, so it fits the forms and APIs you already have.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute -inset-2 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur-xl opacity-50" />
            
            {/* Code Block */}
            <div className="relative bg-background border border-border rounded-xl overflow-hidden shadow-2xl">
              <div className="flex items-center gap-2 px-4 py-3 bg-muted/50 border-b border-border">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-4 text-sm text-muted-foreground">my-form.tsx</span>
              </div>
              <pre className="p-6 overflow-x-auto">
                <code className="text-sm font-mono text-foreground">
                  {codeExample}
                </code>
              </pre>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
