"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
}

export function CodeBlock({ code, language = "tsx", filename, className }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className={cn("relative group rounded-lg overflow-hidden border border-border", className)}
      data-language={language}
    >
      {/* Header */}
      {filename && (
        <div className="flex items-center justify-between px-4 py-2 bg-muted/50 border-b border-border">
          <span className="text-xs text-muted-foreground font-mono">{filename}</span>
        </div>
      )}
      
      {/* Copy Button */}
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 p-2 rounded-md bg-background/80 border border-border opacity-0 group-hover:opacity-100 transition-all duration-200 hover:bg-muted"
        aria-label="Copy code"
      >
        <div className="relative w-4 h-4">
          <Copy 
            className={cn(
              "w-4 h-4 absolute inset-0 transition-all duration-300",
              copied ? "scale-0 opacity-0" : "scale-100 opacity-100"
            )} 
          />
          <Check 
            className={cn(
              "w-4 h-4 absolute inset-0 text-green-500 transition-all duration-300",
              copied ? "scale-100 opacity-100" : "scale-0 opacity-0"
            )} 
          />
        </div>
      </button>

      {/* Code Content */}
      <pre className="p-4 overflow-x-auto bg-muted/30">
        <code className="text-sm font-mono">{code}</code>
      </pre>
    </div>
  );
}
