"use client";

import { motion } from "framer-motion";
import { 
  Calendar, 
  Globe, 
  Moon, 
  Clock, 
  CalendarRange, 
  Shield, 
  Palette, 
  Zap 
} from "lucide-react";

const features = [
  {
    icon: Calendar,
    title: "Single & Range Selection",
    description: "Pick single dates or select date ranges with intuitive interaction.",
  },
  {
    icon: Globe,
    title: "EN/NP Locale Toggle",
    description: "Switch between English and Nepali languages instantly.",
  },
  {
    icon: Moon,
    title: "Dark Mode Support",
    description: "Beautiful dark theme that adapts to system preferences.",
  },
  {
    icon: Clock,
    title: "Time Picker Integration",
    description: "Optional time selection with intuitive hour/minute inputs.",
  },
  {
    icon: CalendarRange,
    title: "Min/Max Date Validation",
    description: "Restrict selectable dates with configurable boundaries.",
  },
  {
    icon: Shield,
    title: "Type-Safe",
    description: "Full TypeScript support with exported types.",
  },
  {
    icon: Palette,
    title: "Customizable Styling",
    description: "Tailwind-based styles that are easy to customize.",
  },
  {
    icon: Zap,
    title: "Performance Optimized",
    description: "Memoized components for minimal re-renders.",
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
            A comprehensive date picker built for Nepali dates, with all the features you expect from a modern component.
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
