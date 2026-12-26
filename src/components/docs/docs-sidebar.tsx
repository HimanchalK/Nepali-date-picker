"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { DOCS } from "@/lib/docs"

export function DocsSidebar() {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar className="top-(--header) h-[calc(100svh-var(--header))]!">
      <SidebarContent className="py-3">
        <nav aria-label="Docs">
          {DOCS.map((group) => (
            <SidebarGroup key={group.title}>
              <SidebarGroupLabel className="text-sm text-muted-foreground">
                {group.title}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.pages.map(({ href, title }) => (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        asChild
                        isActive={pathname === href}
                        className="relative h-9 text-[0.9375rem] before:absolute before:inset-y-1.5 before:left-0 before:w-1 before:scale-y-0 before:rounded-r-full before:bg-brand before:transition-[scale] before:duration-200 before:ease-out data-[active=true]:before:scale-y-100 motion-reduce:before:transition-none max-md:h-11"
                      >
                        <Link
                          href={href}
                          aria-current={pathname === href ? "page" : undefined}
                          onClick={() => setOpenMobile(false)}
                        >
                          <span>{title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}
