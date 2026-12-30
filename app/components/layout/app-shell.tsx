import * as Dialog from "@radix-ui/react-dialog";
import { Menu, Search, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useNavigation } from "react-router";
import { StationerySketch } from "~/components/illustrations";
import { ThemeToggle } from "~/components/theme-toggle";
import { Brand, Navigation } from "./navigation";
import { QuickSearch, useQuickSearch } from "./quick-search";

const ICON_BUTTON =
  "inline-flex size-10.5 items-center justify-center rounded-md text-link outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50";
const TOP_BAR =
  "flex h-17 items-center gap-1 border-b border-border bg-card pl-gutter pr-2";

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
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <LoadingBar />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-rail flex-col overflow-y-auto border-r border-border bg-card px-4 lg:flex">
        <div className="px-1.5 pb-6 pt-7">
          <Brand />
        </div>
        <button
          type="button"
          onClick={search.open}
          aria-keyshortcuts="Meta+K Control+K"
          className="mb-4 flex h-10.5 shrink-0 items-center gap-2.5 rounded-md border border-border px-3 text-muted-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Search aria-hidden size={17} />
          Search
          <kbd aria-hidden className="ml-auto font-sans text-xs">⌘K</kbd>
        </button>
        <Navigation className="space-y-1" />
        <StationerySketch className="mt-auto w-full shrink-0 pt-6 [@media(height<50rem)]:hidden" />
        <div className="mt-auto flex flex-col items-center gap-4 pb-6 pt-5">
          {demoMode && <DemoBadge />}
          <ThemeToggle />
        </div>
      </aside>

      <header className={`sticky top-0 z-20 lg:hidden ${TOP_BAR}`}>
        <Brand />
        <div className="flex-1" />
        <button type="button" aria-label="Search" onClick={search.open} className={ICON_BUTTON}>
          <Search aria-hidden size={20} />
        </button>
        <ThemeToggle compact />
        <MobileNavigation />
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="px-gutter pb-10 pt-6 outline-none lg:ml-rail lg:pt-gutter"
      >
        {demoMode && (
          <p className="mb-4 lg:hidden">
            <DemoBadge />
          </p>
        )}
        {children}
      </main>
      <QuickSearch {...search} />
    </div>
  );
}

function DemoBadge() {
  return <span className="badge badge-neutral">Demo with sample data</span>;
}

function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label="Open navigation" className={ICON_BUTTON}>
        <Menu aria-hidden size={22} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-veil animate-in fade-in-0 lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 top-0 z-50 bg-card shadow-dialog outline-none animate-in fade-in-0 lg:hidden"
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <div className={TOP_BAR}>
            <Brand />
            <div className="flex-1" />
            <Dialog.Close aria-label="Close navigation" className={ICON_BUTTON}>
              <X aria-hidden size={22} />
            </Dialog.Close>
          </div>
          <Navigation
            onNavigate={() => setOpen(false)}
            className="grid grid-cols-2 gap-1 px-2 py-3"
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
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
