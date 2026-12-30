import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useNavigation } from "react-router";
import { ThemeToggle } from "~/components/theme-toggle";
import { Brand, Navigation } from "./navigation";
import { QuickSearch } from "./quick-search";

const ICON_BUTTON =
  "inline-flex size-10 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50";

export function AppShell({
  demoMode,
  children,
}: {
  demoMode: boolean;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <LoadingBar />

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-14 items-center border-b border-sidebar-border px-5">
          <Brand />
        </div>
        <Navigation />
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/85 px-3 backdrop-blur-md md:px-8">
          <MobileNavigation />
          <QuickSearch />
          <div className="flex-1" />
          {demoMode && (
            <span className="badge badge-neutral">
              Demo with sample data
            </span>
          )}
          <ThemeToggle />
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="px-4 py-6 outline-none md:px-8 md:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function MobileNavigation() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Open navigation"
        className={`${ICON_BUTTON} md:hidden`}
      >
        <Menu aria-hidden size={20} />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50 animate-in fade-in-0 md:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground outline-none animate-in slide-in-from-left md:hidden"
        >
          <Dialog.Title className="sr-only">Navigation</Dialog.Title>
          <div className="flex h-14 items-center justify-between border-b border-sidebar-border pl-5 pr-2">
            <Brand />
            <Dialog.Close aria-label="Close navigation" className={ICON_BUTTON}>
              <X aria-hidden size={18} />
            </Dialog.Close>
          </div>
          <Navigation onNavigate={() => setOpen(false)} />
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
