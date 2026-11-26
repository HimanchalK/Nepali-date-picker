import Link from "next/link";
import { Calendar, Github, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg mb-4">
              <Calendar className="w-6 h-6 text-primary" />
              <span>Nepali Date Picker</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-sm">
              A beautiful, accessible Bikram Sambat date picker for React and Next.js applications.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-4">Documentation</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/docs/introduction" className="hover:text-foreground transition-colors">Introduction</Link></li>
              <li><Link href="/docs/installation" className="hover:text-foreground transition-colors">Installation</Link></li>
              <li><Link href="/docs/usage" className="hover:text-foreground transition-colors">Usage</Link></li>
              <li><Link href="/docs/api" className="hover:text-foreground transition-colors">API Reference</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold mb-4">Connect</h4>
            <div className="flex gap-4">
              <Link 
                href="https://github.com/HimanchalK/Nepali-date-picker"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub repository"
                className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors"
              >
                <Github className="w-5 h-5" />
              </Link>
              <Link 
                href="https://twitter.com" 
                target="_blank"
                className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Nepali Date Picker. Open source under MIT license.</p>
        </div>
      </div>
    </footer>
  );
}
