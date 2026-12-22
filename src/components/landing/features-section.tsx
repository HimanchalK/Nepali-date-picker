"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  CalendarRange,
  Clock,
  Code,
  Globe,
  Keyboard,
  Palette,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "Your shadcn/ui",
    description: "Renders the Calendar in your project, so it matches your style and theme.",
  },
  {
    icon: Calendar,
    title: "Real Date values",
    description: "Works with your existing forms, validation and APIs.",
  },
  {
    icon: CalendarRange,
    title: "Single, range and multiple",
    description: "Every selection mode of the shadcn/ui Calendar.",
  },
  {
    icon: Globe,
    title: "English and Nepali",
    description: "Month names, weekdays and digits in either language.",
  },
  {
    icon: Shield,
    title: "Disable any date",
    description: "Before, after, weekdays, ranges or your own function.",
  },
  {
    icon: Keyboard,
    title: "Keyboard and screen readers",
    description: "Full keyboard navigation, with labels in both languages.",
  },
  {
    icon: Clock,
    title: "Time zone safe",
    description: "Tested in six time zones, including across daylight saving.",
  },
  {
    icon: Code,
    title: "You own the code",
    description: "Copied into your project by the shadcn CLI. No package to wait on.",
  },
];

export function FeaturesSection() {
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
            Everything You Need
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything the shadcn/ui date picker does, on the Nepali calendar.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group p-6 bg-background rounded-xl border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
