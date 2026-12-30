import { Menu, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useNavigation } from "react-router";
import { StationerySketch } from "~/components/illustrations";
import { ThemeToggle } from "~/components/theme-toggle";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Kbd } from "~/components/ui/kbd";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import { Sidebar, SidebarFooter, SidebarHeader, SidebarInset } from "~/components/ui/sidebar";
import { Brand, Navigation } from "./navigation";
import { QuickSearch, useQuickSearch } from "./quick-search";

export function AppShell({
  demoMode,
  children,
}: {
  demoMode: boolean;
  children: ReactNode;
}) {
  const search = useQuickSearch();

  return (
    <div className="min-h-dvh">
      <Button asChild className="fixed top-3 left-4 z-50 not-focus:-translate-y-20">
        <a href="#main">Skip to content</a>
      </Button>
      <LoadingBar />

      <Sidebar>
        <SidebarHeader>
          <Brand />
          <Button
            variant="outline"
            onClick={search.open}
            aria-keyshortcuts="Meta+K Control+K"
            className="w-full justify-start"
          >
            <Search aria-hidden />
            Search
            <Kbd aria-hidden className="ml-auto">⌘K</Kbd>
          </Button>
        </SidebarHeader>
        <Navigation />
        <SidebarFooter>
          {/* Only where it fits without making the menu scroll. */}
          <StationerySketch className="w-full [@media(height<50rem)]:hidden" />
          <ThemeToggle />
          {demoMode && <DemoBadge />}
        </SidebarFooter>
      </Sidebar>

      <header className="sticky top-0 z-20 lg:hidden">
        <TopBar>
          <Button variant="ghost" size="icon" aria-label="Search" onClick={search.open}>
            <Search aria-hidden />
          </Button>
          <ThemeToggle compact />
          <MobileNavigation />
        </TopBar>
      </header>

      <SidebarInset id="main" tabIndex={-1}>
        {demoMode && (
          <p className="mb-4 lg:hidden">
            <DemoBadge />
          </p>
        )}
        {children}
      </SidebarInset>
      <QuickSearch {...search} />
    </div>
  );
}

function DemoBadge() {
  return <Badge>Demo with sample data</Badge>;
}

/** The brand and a few icon buttons, on narrow screens. */
function TopBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-17 items-center gap-1 border-b bg-sidebar pr-2 pl-gutter">
      <Brand />
      <div className="flex-1" />
      {children}
    </div>
  );
}

function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open navigation">
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined} className="lg:hidden">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <TopBar>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close navigation">
              <X aria-hidden />
            </Button>
          </SheetClose>
        </TopBar>
        <Navigation onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function LoadingBar() {
  const isLoading = useNavigation().state !== "idle";
  return (
    <div role="status" className="fixed inset-x-0 top-0 z-50 h-0.5">
      {isLoading && (
        <>
          <div className="h-full animate-pulse bg-primary delay-150" />
          <span className="sr-only">Loading</span>
        </>
      )}
    </div>
  );
}
