import { DocsSidebar } from "@/components/docs/docs-sidebar"
import { Footer } from "@/components/site/footer"
import { Header } from "@/components/site/header"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider className="flex-col">
      <Header
        start={<SidebarTrigger className="-ml-2 size-11" />}
        className="sticky top-0 z-20 border-b bg-background px-4 sm:px-6"
      />
      <div className="flex flex-1">
        <DocsSidebar />
        <SidebarInset id="content" tabIndex={-1} className="min-w-0 outline-none">
          {children}
          <Footer className="mx-4 mt-auto sm:mx-8" />
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
