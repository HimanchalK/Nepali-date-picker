"use client";

import { motion } from "framer-motion";

const codeExample = `import { BSDatePicker } from 'nepali-date-picker/components';

function MyComponent() {
  const [date, setDate] = useState({ year: 2081, month: 0, day: 1 });

  return (
    <BSDatePicker 
      value={date}
      onChange={setDate}
      locale="np"
      minDate={{ year: 2080, month: 0, day: 1 }}
      maxDate={{ year: 2082, month: 11, day: 30 }}
    />
  );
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
            Get started with just a few lines of code. Full TypeScript support included.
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
                <span className="ml-4 text-sm text-muted-foreground">App.tsx</span>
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
