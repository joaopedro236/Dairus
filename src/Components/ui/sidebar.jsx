
import * as React from "react"
import * as SidebarPrimitive from "@animate-ui/react/primitives/sidebar"
import { PanelLeft } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/Components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/Components/ui/sheet"

const SIDEBAR_WIDTH = "16rem"
const SIDEBAR_WIDTH_ICON = "4rem"

const useSidebar = SidebarPrimitive.useSidebar

function SidebarProvider({ className, style, ...props }) {
  return (
    <SidebarPrimitive.Provider
      defaultOpen={false}
      data-slot="sidebar-wrapper"
      style={{
        "--sidebar-width": SIDEBAR_WIDTH,
        "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
        ...style,
      }}
      className={cn(
        "group/sidebar-wrapper flex min-h-svh w-full",
        className
      )}
      {...props}
    />
  )
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "icon",
  className,
  children,
  ...props
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side={side}
          data-sidebar="sidebar"
          data-slot="sidebar"
          className="border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
          style={{ width: "min(18rem, 85vw)" }}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Navegação</SheetTitle>
            <SheetDescription>
              Menu principal da aplicação.
            </SheetDescription>
          </SheetHeader>

          <SidebarPrimitive.Highlight className="flex h-full w-full flex-col items-stretch justify-start overflow-hidden bg-sidebar text-sidebar-foreground">
            {children}
          </SidebarPrimitive.Highlight>
        </SheetContent>
      </Sheet>
    )
  }

  if (collapsible === "none") {
    return (
      <div
        className={cn(
          "flex h-full w-[var(--sidebar-width)] shrink-0 flex-col items-stretch justify-start bg-sidebar text-sidebar-foreground",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      data-slot="sidebar"
      data-state={state}
      data-side={side}
      data-variant={variant}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      className={cn(
        "group peer relative hidden shrink-0 md:block",
        className
      )}
    >
      <SidebarPrimitive.Gap
        data-slot="sidebar-gap"
        className={cn(
          "relative h-svh w-[var(--sidebar-width)] bg-transparent",
          "transition-[width] duration-300 ease-in-out",
          "group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]",
          "group-data-[collapsible=offcanvas]:w-0"
        )}
      />

      <SidebarPrimitive.Container
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          "fixed inset-y-0 z-20 hidden h-svh w-[var(--sidebar-width)] md:flex",
          "transition-[width,transform] duration-300 ease-in-out",
          "data-[side=left]:left-0 data-[side=right]:right-0",
          "group-data-[collapsible=icon]:w-[var(--sidebar-width-icon)]",
          "group-data-[collapsible=offcanvas]:-translate-x-full",
          "group-data-[side=right]:group-data-[collapsible=offcanvas]:translate-x-full",
          side === "left" ? "border-r" : "border-l",
          "border-sidebar-border"
        )}
        {...props}
      >
        <SidebarPrimitive.Highlight
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col items-stretch justify-start overflow-hidden bg-sidebar text-sidebar-foreground"
        >
          {children}
        </SidebarPrimitive.Highlight>
      </SidebarPrimitive.Container>
    </div>
  )
}

function SidebarTrigger({ className, onClick, ...props }) {
  const { toggleSidebar, open, openMobile, isMobile } = useSidebar()

  return (
    <Button
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon"
      className={cn("size-9 shrink-0", className)}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeft
        className={cn(
          "size-5 transition-transform duration-300",
          !(isMobile ? openMobile : open) && "rotate-180"
        )}
      />
      <span className="sr-only">Alternar menu</span>
    </Button>
  )
}

function SidebarInset({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-inset"
      className={cn(
        "relative flex min-h-svh min-w-0 flex-1 flex-col bg-background",
        className
      )}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn(
        "flex w-full shrink-0 flex-col items-stretch gap-2 p-3",
        className
      )}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn(
        "flex shrink-0 flex-col items-stretch gap-2 p-4",
        className
      )}
      {...props}
    />
  )
}

function SidebarContent({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn(
        "flex min-h-0 flex-1 flex-col items-stretch justify-start",
        "gap-3 overflow-x-hidden overflow-y-auto p-4",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroup({ className, ...props }) {
  return (
    <section
      data-slot="sidebar-group"
      className={cn(
        "flex w-full min-w-0 flex-col items-stretch justify-start gap-1 p-1",
        className
      )}
      {...props}
    />
  )
}

function SidebarGroupLabel({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-group-label"
      className={cn(
        "w-full px-4 py-2 text-left text-xs font-medium text-muted-foreground",
        "group-data-[collapsible=icon]:hidden",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn(
        "flex w-full min-w-0 flex-col items-stretch justify-start gap-2 px-0",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuItem({ className, ...props }) {
  return (
    <li
      data-slot="sidebar-menu-item"
      className={cn(
        "group/menu-item relative flex w-full min-w-0 justify-start",
        className
      )}
      {...props}
    />
  )
}

function SidebarMenuButton({
  className,
  isActive = false,
  tooltip,
  children,
  ...props
}) {
  const { state } = useSidebar()
  const isCollapsed = state === "collapsed"

  return (
    <button
      data-sidebar="menu-button"
      data-slot="sidebar-menu-button"
      data-active={isActive}
      title={
        typeof tooltip === "string" && isCollapsed
          ? tooltip
          : undefined
      }
      className={cn(
        "flex h-10 w-full min-w-0 items-center justify-start gap-3",
        "rounded-lg text-left text-sm outline-none",
        "transition-colors duration-200",
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        "focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        "data-[active=true]:bg-sidebar-accent",
        "data-[active=true]:font-semibold",
        "data-[active=true]:text-sidebar-accent-foreground",
        !isCollapsed && "px-4",
        isCollapsed && "size-10 justify-center px-0",
        "[&>svg]:size-5 [&>svg]:shrink-0",
        "[&>span]:truncate",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}

function SidebarSeparator({ className, ...props }) {
  return (
    <div
      data-slot="sidebar-separator"
      className={cn("mx-3 h-px shrink-0 bg-sidebar-border", className)}
      {...props}
    />
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
