"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  BookOpen, 
  Download, 
  Code2, 
  FileCode, 
  Sparkles,
} from "lucide-react";

const sidebarItems = [
  {
    title: "Getting Started",
    items: [
      { href: "/docs/introduction", label: "Introduction", icon: BookOpen },
      { href: "/docs/installation", label: "Installation", icon: Download },
    ],
  },
  {
    title: "Usage",
    items: [
      { href: "/docs/usage", label: "Usage", icon: Code2 },
      { href: "/docs/api", label: "API Reference", icon: FileCode },
      { href: "/docs/advanced", label: "Forms and time zones", icon: Sparkles },
    ],
  },
];

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <aside className="h-full overflow-y-auto bg-background">
      <nav className="p-6 space-y-8">
        {sidebarItems.map((section) => (
          <div key={section.title}>
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-3">
              {section.title}
            </h4>
            <ul className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                        isActive
                          ? "bg-primary text-primary-foreground font-medium shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent"
                      )}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

