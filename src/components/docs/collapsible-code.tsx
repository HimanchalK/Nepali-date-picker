"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { CodeBlock } from "./code-block";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface CollapsibleCodeProps {
  code: string;
  language?: string;
  title?: string;
  defaultOpen?: boolean;
  children?: React.ReactNode; // Preview slot
}

export function CollapsibleCode({ 
  code, 
  language = "tsx", 
  title = "View Code",
  defaultOpen = false,
  children 
}: CollapsibleCodeProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      {/* Preview Area */}
      {children && (
        <div className="p-6 bg-muted/20 border-b border-border">
          {children}
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
      >
        <span>{title}</span>
        <ChevronDown 
          className={cn(
            "w-4 h-4 transition-transform duration-200",
            isOpen && "rotate-180"
          )} 
        />
      </button>

      {/* Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <CodeBlock code={code} language={language} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
