import { Navbar } from "@/components/landing/navbar";
import { DocsSidebar } from "@/components/docs/docs-sidebar";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex flex-1 pt-16">
        {/* Sidebar wrapper with fixed positioning/sticky behavior */}
        <div className="hidden md:block w-64 border-r border-border h-[calc(100vh-4rem)] sticky top-16 shrink-0 bg-background">
          <DocsSidebar />
        </div>
        
        {/* Scrollable content area */}
        <main className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto px-6 md:px-12 py-16">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

