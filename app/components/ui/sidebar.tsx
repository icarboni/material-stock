import type { ComponentProps } from "react";
import { cn } from "cn";
import { Slot } from "radix-ui";
import { Separator } from "./separator";

/** Stays beside the page on wide screens. Narrow ones show the menu in a Sheet. */
function Sidebar({ className, ...props }: ComponentProps<"aside">) {
  return (
    <aside
      data-slot="sidebar"
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden w-sidebar flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar px-4 text-sidebar-foreground lg:flex",
        className
      )}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex flex-col gap-6 pt-7 pb-4", className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      className={cn("mt-auto flex flex-col items-center gap-4 pt-5 pb-6", className)}
      {...props}
    />
  );
}

/** Takes the rest of the window. */
function SidebarInset({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn("px-gutter pt-6 pb-10 outline-none lg:ml-sidebar lg:pt-gutter", className)}
      {...props}
    />
  );
}

/** One column in the sidebar, two in the menu on narrow screens. */
function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      className={cn("grid gap-1 max-lg:grid-cols-2 max-lg:px-2 max-lg:py-1", className)}
      {...props}
    />
  );
}

function SidebarMenuItem(props: ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" {...props} />;
}

/** Marks the current page by the aria-current that NavLink sets. */
function SidebarMenuButton({
  className,
  asChild = false,
  ...props
}: ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="sidebar-menu-button"
      className={cn(
        "flex h-11 w-full items-center gap-3.5 rounded-md px-3.5 text-[0.9375rem] outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 focus-visible:ring-inset aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-semibold aria-[current=page]:text-sidebar-accent-foreground [&_svg]:size-5 [&_svg]:shrink-0",
        className
      )}
      {...props}
    />
  );
}

function SidebarSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      className={cn("mx-3 my-3 w-auto bg-sidebar-border max-lg:hidden", className)}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
};
